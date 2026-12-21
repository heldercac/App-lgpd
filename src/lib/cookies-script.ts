// Script do banner, servido em /cookies/<chave>/banner.js e instalado no site do cliente.
// JavaScript puro, sem dependências, com a interface isolada em shadow DOM (o CSS do site não interfere).
// Textos entram só por textContent: nada do cadastro vira HTML.
//
// No site: scripts não necessários ficam como <script type="text/plain" data-categoria="estatisticas" ...>
// e são ativados depois da permissão. Também atualiza o modo de consentimento do Google (gtag), se houver,
// e dispara o evento "consentimento-cookies" com as escolhas. API: window.ConsentimentoCookies.abrir().
import { CATEGORIAS_COOKIE, MESES_VALIDADE_ESCOLHA, categoriasEmUso } from "./cookies";
import type { SiteCookies } from "./tipos";

export interface ConfigBanner {
  chave: string;
  versao: number;
  endpoint: string | null;
  politica: string;
  titulo: string;
  texto: string;
  posicao: SiteCookies["banner"]["posicao"];
  cor: string;
  categorias: { id: string; rotulo: string; descricao: string; obrigatoria: boolean; cookies: string[] }[];
  meses: number;
  previa: boolean;
}

export function configBanner(s: SiteCookies, origem: string, previa = false): ConfigBanner {
  const usadas = categoriasEmUso(s);
  return {
    chave: s.chave,
    versao: s.versao,
    endpoint: previa ? null : `${origem}/cookies/${s.chave}/registro`,
    politica: s.banner.politica_url || `${origem}/cookies/${s.chave}`,
    titulo: s.banner.titulo,
    texto: s.banner.texto,
    posicao: s.banner.posicao,
    cor: /^#[0-9a-f]{3,8}$/i.test(s.banner.cor) ? s.banner.cor : "#1f4d3f",
    categorias: (usadas.includes("necessarios") ? usadas : (["necessarios", ...usadas] as const)).map((id) => ({
      id,
      rotulo: CATEGORIAS_COOKIE[id].rotulo,
      descricao: CATEGORIAS_COOKIE[id].descricao,
      obrigatoria: id === "necessarios",
      cookies: s.cookies.filter((k) => k.categoria === id).map((k) => (k.fornecedor ? `${k.nome} (${k.fornecedor})` : k.nome)),
    })),
    meses: MESES_VALIDADE_ESCOLHA,
    previa,
  };
}

/** JSON seguro dentro de um arquivo JavaScript. */
const json = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

export function scriptBanner(cfg: ConfigBanner) {
  return `/* Banner de consentimento de cookies (LGPD, arts. 7º, I, 8º e 9º) */
(function () {
  "use strict";
  if (window.ConsentimentoCookies) return;
  var C = ${json(cfg)};
  var K = "consentimento_cookies_" + C.chave;
  var OPC = C.categorias.filter(function (c) { return !c.obrigatoria; }).map(function (c) { return c.id; });
  var host, raiz, aberto = false;

  function lerSalvo() {
    try { return JSON.parse(localStorage.getItem(K) || "null"); } catch (e) { return null; }
  }
  function valido(v) {
    return v && v.versao === C.versao && v.escolhas && Date.now() - v.em < C.meses * 30.44 * 864e5;
  }
  function novoId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).slice(0, 32);
  }
  function todas(v) {
    var e = {};
    OPC.forEach(function (c) { e[c] = v; });
    ["funcionais", "estatisticas", "publicidade"].forEach(function (c) { if (!(c in e)) e[c] = false; });
    return e;
  }

  function aplicar(e) {
    var lista = document.querySelectorAll('script[type="text/plain"][data-categoria]');
    for (var i = 0; i < lista.length; i++) {
      var s = lista[i], cat = s.getAttribute("data-categoria");
      if (!e[cat] || s.getAttribute("data-ativado")) continue;
      var n = document.createElement("script");
      for (var j = 0; j < s.attributes.length; j++) {
        var a = s.attributes[j];
        if (a.name !== "type" && a.name !== "data-categoria") n.setAttribute(a.name, a.value);
      }
      n.text = s.text;
      s.setAttribute("data-ativado", "1");
      s.parentNode.insertBefore(n, s.nextSibling);
    }
    if (typeof window.gtag === "function") {
      var g = function (v) { return v ? "granted" : "denied"; };
      window.gtag("consent", "update", {
        analytics_storage: g(e.estatisticas), ad_storage: g(e.publicidade), ad_user_data: g(e.publicidade),
        ad_personalization: g(e.publicidade), functionality_storage: g(e.funcionais), personalization_storage: g(e.funcionais)
      });
    }
    try { window.dispatchEvent(new CustomEvent("consentimento-cookies", { detail: e })); } catch (x) {}
  }

  function enviar(reg, acao) {
    if (!C.endpoint) return;
    var corpo = JSON.stringify({ identificador: reg.id, versao: reg.versao, escolhas: reg.escolhas, acao: acao, pagina: location.pathname });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(C.endpoint, new Blob([corpo], { type: "text/plain" }))) return;
    } catch (x) {}
    try { fetch(C.endpoint, { method: "POST", body: corpo, mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain" } }); } catch (x) {}
  }

  function decidir(e, acao) {
    var antigo = lerSalvo();
    var reg = { versao: C.versao, escolhas: e, em: Date.now(), id: (antigo && antigo.id) || novoId() };
    if (!C.previa) { try { localStorage.setItem(K, JSON.stringify(reg)); } catch (x) {} }
    enviar(reg, acao);
    aplicar(e);
    fechar();
  }

  function el(tag, props, filhos) {
    var n = document.createElement(tag);
    for (var k in props || {}) {
      if (k === "texto") n.textContent = props[k];
      else if (k === "ao") n.addEventListener("click", props[k]);
      else n.setAttribute(k, props[k]);
    }
    (filhos || []).forEach(function (f) { if (f) n.appendChild(f); });
    return n;
  }

  var CSS = [
    ":host{all:initial}",
    "*{box-sizing:border-box;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}",
    ".fundo{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:2147483646}",
    ".caixa{position:fixed;z-index:2147483647;background:#fff;color:#1c1c1c;box-shadow:0 8px 30px rgba(0,0,0,.18);padding:20px 22px;font-size:14px;line-height:1.5;max-height:90vh;overflow:auto}",
    ".rodape{left:0;right:0;bottom:0;border-top:1px solid #ddd}",
    ".rodape .dentro{max-width:1080px;margin:0 auto;display:flex;gap:20px;align-items:flex-end;flex-wrap:wrap}",
    ".rodape .texto{flex:1 1 420px}",
    ".canto{right:16px;bottom:16px;width:min(400px,calc(100vw - 32px));border-radius:10px}",
    ".centro{left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,calc(100vw - 32px));border-radius:10px}",
    "h2{font-size:16px;margin:0 0 6px;font-weight:650}",
    "p{margin:0 0 8px}",
    "a{color:var(--cor);text-decoration:underline}",
    ".botoes{display:flex;gap:8px;flex-wrap:wrap}",
    "button{font:inherit;font-size:14px;cursor:pointer;border-radius:6px;padding:9px 16px;border:1px solid var(--cor)}",
    ".principal{background:var(--cor);color:#fff;font-weight:600}",
    ".texto-botao{background:none;border-color:transparent;color:var(--cor);text-decoration:underline;padding-left:4px;padding-right:4px}",
    "button:focus-visible{outline:2px solid var(--cor);outline-offset:2px}",
    ".cat{border-top:1px solid #eee;padding:10px 0}",
    ".cat-topo{display:flex;justify-content:space-between;align-items:center;gap:12px;font-weight:600}",
    ".cat p{color:#555;font-size:13px;margin:4px 0 0}",
    ".cat small{display:block;color:#777;font-size:12px;margin-top:4px}",
    "input[type=checkbox]{width:18px;height:18px;accent-color:var(--cor)}",
    ".fixo{color:#777;font-size:12px;font-weight:500}",
    ".reabrir{position:fixed;left:14px;bottom:14px;z-index:2147483645;background:#fff;color:#1c1c1c;border:1px solid #ccc;border-radius:999px;padding:6px 12px;font-size:12px;box-shadow:0 2px 8px rgba(0,0,0,.12)}"
  ].join("");

  function montar() {
    if (host) return;
    host = document.createElement("div");
    host.setAttribute("data-consentimento-cookies", "");
    document.body.appendChild(host);
    raiz = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    host.style.setProperty("--cor", C.cor);
  }

  function limpar() {
    while (raiz.firstChild) raiz.removeChild(raiz.firstChild);
    raiz.appendChild(el("style", { texto: CSS }));
  }

  function fechar() {
    aberto = false;
    limpar();
    raiz.appendChild(el("button", { "class": "reabrir", type: "button", "aria-label": "Preferências de cookies", texto: "Cookies", ao: function () { abrir(true); } }));
  }

  function primeiraCamada() {
    var pos = C.posicao === "centro" || C.posicao === "canto" ? C.posicao : "rodape";
    var caixa = el("div", { "class": "caixa " + pos, role: "dialog", "aria-modal": pos === "centro" ? "true" : "false", "aria-labelledby": "cc-titulo" }, [
      el("div", { "class": "dentro" }, [
        el("div", { "class": "texto" }, [
          el("h2", { id: "cc-titulo", texto: C.titulo }),
          el("p", { texto: C.texto }),
          el("p", {}, [el("a", { href: C.politica, target: "_blank", rel: "noopener", texto: "Política de cookies" })])
        ]),
        el("div", { "class": "botoes" }, [
          el("button", { type: "button", "class": "principal", texto: "Rejeitar não necessários", ao: function () { decidir(todas(false), "rejeitar"); } }),
          el("button", { type: "button", "class": "principal", texto: "Aceitar todos", ao: function () { decidir(todas(true), "aceitar_todos"); } }),
          el("button", { type: "button", "class": "texto-botao", texto: "Escolher por categoria", ao: segundaCamada })
        ])
      ])
    ]);
    return caixa;
  }

  function segundaCamada() {
    limpar();
    var salvo = lerSalvo();
    var atual = valido(salvo) ? salvo.escolhas : todas(false);
    var marcas = {};
    var itens = C.categorias.map(function (c) {
      var controle;
      if (c.obrigatoria) controle = el("span", { "class": "fixo", texto: "Sempre ativos" });
      else {
        controle = el("input", { type: "checkbox", id: "cc-" + c.id, "aria-label": c.rotulo });
        controle.checked = !!atual[c.id];
        marcas[c.id] = controle;
      }
      return el("div", { "class": "cat" }, [
        el("div", { "class": "cat-topo" }, [el("label", { "for": "cc-" + c.id, texto: c.rotulo }), controle]),
        el("p", { texto: c.descricao }),
        c.cookies.length ? el("small", { texto: "Cookies: " + c.cookies.join(", ") }) : null
      ]);
    });
    raiz.appendChild(el("div", { "class": "fundo" }));
    raiz.appendChild(el("div", { "class": "caixa centro", role: "dialog", "aria-modal": "true", "aria-labelledby": "cc-titulo2" }, [
      el("h2", { id: "cc-titulo2", texto: "Escolha os cookies" }),
      el("p", {}, [el("a", { href: C.politica, target: "_blank", rel: "noopener", texto: "Política de cookies" })])
    ].concat(itens, [
      el("div", { "class": "botoes", style: "margin-top:12px" }, [
        el("button", { type: "button", "class": "principal", texto: "Salvar escolhas", ao: function () {
          var e = todas(false);
          for (var k in marcas) e[k] = marcas[k].checked;
          var todasMarcadas = OPC.every(function (k) { return e[k]; });
          var nenhuma = OPC.every(function (k) { return !e[k]; });
          decidir(e, todasMarcadas ? "aceitar_todos" : nenhuma ? "rejeitar" : "personalizar");
        } }),
        el("button", { type: "button", "class": "principal", texto: "Rejeitar não necessários", ao: function () { decidir(todas(false), "rejeitar"); } }),
        el("button", { type: "button", "class": "principal", texto: "Aceitar todos", ao: function () { decidir(todas(true), "aceitar_todos"); } })
      ])
    ])));
  }

  function abrir(direto) {
    montar();
    limpar();
    aberto = true;
    if (direto) segundaCamada();
    else raiz.appendChild(primeiraCamada());
  }

  window.ConsentimentoCookies = {
    abrir: function () { abrir(true); },
    escolhas: function () { var s = lerSalvo(); return valido(s) ? s.escolhas : null; },
    versao: C.versao
  };

  function iniciar() {
    var s = lerSalvo();
    if (valido(s) && !C.previa) { aplicar(s.escolhas); montar(); fechar(); }
    else abrir(false);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
  void aberto;
})();
`;
}
