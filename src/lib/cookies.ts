// Cookies e consentimento. A LGPD não fala em "cookies" nem em "banner": quando um cookie identifica o
// visitante, ele trata dado pessoal (art. 5º, I) e precisa de hipótese legal (art. 7º). Os cookies não
// necessários dependem do consentimento livre, informado e inequívoco (arts. 5º, XII, e 8º), que pode ser
// revogado a qualquer momento (art. 8º, § 5º), com informação clara sobre o tratamento (art. 9º).
// Referência: Guia orientativo da ANPD sobre cookies e proteção de dados pessoais (2022). As regras de
// revisão e de nova consulta abaixo são do programa da consultoria.
import type { AcaoConsentimento, BannerCookies, CategoriaCookie, CategoriaOpcional, Cliente, ConsentimentoCookies, CookieSite, SiteCookies } from "./tipos";

type Tom = "neutro" | "perigo" | "alerta" | "ok" | "info";

export const MESES_REVISAO_COOKIES = 12;
/** Depois disso o banner pergunta de novo, mesmo sem mudança nos cookies. */
export const MESES_VALIDADE_ESCOLHA = 12;

export const CATEGORIAS_COOKIE: Record<CategoriaCookie, { rotulo: string; descricao: string; base: string; tom: Tom }> = {
  necessarios: {
    rotulo: "Necessários",
    descricao: "Fazem o site funcionar: segurança, sessão, carrinho, registro da própria escolha sobre cookies. Não podem ser desligados.",
    base: "Legítimo interesse ou execução de contrato (art. 7º, IX e V)",
    tom: "neutro",
  },
  funcionais: {
    rotulo: "Funcionais",
    descricao: "Lembram preferências, como idioma, região ou itens vistos, e ligam recursos de terceiros, como chat e vídeos.",
    base: "Consentimento (arts. 7º, I, e 8º)",
    tom: "info",
  },
  estatisticas: {
    rotulo: "Estatísticas",
    descricao: "Medem visitas, páginas mais acessadas e o desempenho do site, para melhorar o conteúdo.",
    base: "Consentimento (arts. 7º, I, e 8º)",
    tom: "alerta",
  },
  publicidade: {
    rotulo: "Publicidade",
    descricao: "Criam um perfil de interesses para mostrar anúncios aqui e em outros sites e medir campanhas.",
    base: "Consentimento (arts. 7º, I, e 8º)",
    tom: "perigo",
  },
};
export const OPCIONAIS: CategoriaOpcional[] = ["funcionais", "estatisticas", "publicidade"];
export const ORDEM_CATEGORIAS: CategoriaCookie[] = ["necessarios", ...OPCIONAIS];

export const POSICOES_BANNER: Record<BannerCookies["posicao"], string> = {
  rodape: "Faixa no rodapé",
  canto: "Caixa no canto",
  centro: "Janela no centro",
};

export const ACOES_CONSENTIMENTO: Record<AcaoConsentimento, { rotulo: string; tom: Tom }> = {
  aceitar_todos: { rotulo: "Aceitou todos", tom: "ok" },
  personalizar: { rotulo: "Escolheu categorias", tom: "info" },
  rejeitar: { rotulo: "Rejeitou os não necessários", tom: "neutro" },
};

export const bannerPadrao = (cliente: Pick<Cliente, "razao_social" | "nome_fantasia">): BannerCookies => ({
  titulo: "Sua privacidade",
  texto: `${cliente.nome_fantasia ?? cliente.razao_social} usa cookies necessários para o site funcionar e, se você permitir, cookies de estatísticas, funcionais e de publicidade. Você pode aceitar, rejeitar ou escolher por categoria, e mudar de ideia a qualquer momento.`,
  posicao: "rodape",
  cor: "#1f4d3f",
  politica_url: null,
});

// ------------------------------------------------------------------ catálogo de cookies conhecidos

type Conhecido = Omit<CookieSite, "nome"> & { padrao: string };
const c = (padrao: string, fornecedor: string, categoria: CategoriaCookie, duracao: string, finalidade: string, terceiro = true, pais: string | null = null): Conhecido => ({
  padrao,
  fornecedor,
  categoria,
  duracao,
  finalidade,
  terceiro,
  pais,
});
const EUA = "Estados Unidos";

/** Cookies comuns, para preencher fornecedor, categoria, duração e finalidade. Confira no site antes de publicar. */
export const COOKIES_CONHECIDOS: Conhecido[] = [
  c("_ga", "Google Analytics", "estatisticas", "2 anos", "Distingue visitantes para contar acessos.", false, EUA),
  c("_ga_*", "Google Analytics", "estatisticas", "2 anos", "Guarda o estado da sessão de medição.", false, EUA),
  c("_gid", "Google Analytics", "estatisticas", "24 horas", "Distingue visitantes no mesmo dia.", false, EUA),
  c("_gat*", "Google Analytics", "estatisticas", "1 minuto", "Limita a frequência de envio de dados de medição.", false, EUA),
  c("_gcl_au", "Google Ads", "publicidade", "3 meses", "Mede a conversão de anúncios.", false, EUA),
  c("IDE", "Google (DoubleClick)", "publicidade", "13 meses", "Mostra e mede anúncios conforme os interesses do visitante.", true, EUA),
  c("test_cookie", "Google (DoubleClick)", "publicidade", "15 minutos", "Verifica se o navegador aceita cookies.", true, EUA),
  c("NID", "Google", "publicidade", "6 meses", "Guarda preferências e interesses para anúncios.", true, EUA),
  c("_fbp", "Meta (Facebook)", "publicidade", "3 meses", "Identifica o navegador para anúncios e medição de campanhas.", false, EUA),
  c("fr", "Meta (Facebook)", "publicidade", "3 meses", "Mostra e mede anúncios.", true, EUA),
  c("_ttp", "TikTok", "publicidade", "13 meses", "Mede campanhas e personaliza anúncios.", false),
  c("_pin_unauth", "Pinterest", "publicidade", "1 ano", "Agrupa ações do visitante para anúncios.", false, EUA),
  c("li_gc", "LinkedIn", "funcionais", "6 meses", "Guarda a escolha do visitante sobre cookies do LinkedIn.", true, EUA),
  c("bcookie", "LinkedIn", "publicidade", "1 ano", "Identifica o navegador para anúncios e botões de compartilhamento.", true, EUA),
  c("lidc", "LinkedIn", "funcionais", "24 horas", "Escolhe o servidor que atende o visitante.", true, EUA),
  c("MUID", "Microsoft", "publicidade", "13 meses", "Identifica o navegador para anúncios e medição.", true, EUA),
  c("_clck", "Microsoft Clarity", "estatisticas", "1 ano", "Identifica o visitante entre sessões para medir o uso.", false, EUA),
  c("_clsk", "Microsoft Clarity", "estatisticas", "1 dia", "Agrupa as páginas vistas numa sessão.", false, EUA),
  c("_hjSessionUser_*", "Hotjar", "estatisticas", "1 ano", "Identifica o visitante entre sessões para medir o uso.", false),
  c("_hjSession_*", "Hotjar", "estatisticas", "30 minutos", "Agrupa os dados de uma sessão.", false),
  c("hubspotutk", "HubSpot", "estatisticas", "6 meses", "Identifica o visitante para relacionar visitas e formulários.", false, EUA),
  c("__hstc", "HubSpot", "estatisticas", "6 meses", "Conta sessões e datas de visita.", false, EUA),
  c("__hssc", "HubSpot", "estatisticas", "30 minutos", "Conta as páginas vistas na sessão.", false, EUA),
  c("__trf.src", "RD Station", "estatisticas", "1 ano", "Registra a origem do visitante para relacionar visitas e conversões.", false),
  c("rdtrk", "RD Station", "estatisticas", "1 ano", "Registra as páginas visitadas para relacionar visitas e conversões.", false),
  c("YSC", "YouTube", "funcionais", "Sessão", "Conta visualizações de vídeos incorporados.", true, EUA),
  c("VISITOR_INFO1_LIVE", "YouTube", "publicidade", "6 meses", "Estima a banda do visitante e guarda preferências do player.", true, EUA),
  c("__cf_bm", "Cloudflare", "necessarios", "30 minutos", "Diferencia pessoas de robôs, para proteger o site.", false, EUA),
  c("cf_clearance", "Cloudflare", "necessarios", "1 ano", "Registra que o visitante passou na verificação de segurança.", false, EUA),
  c("PHPSESSID", "Site (PHP)", "necessarios", "Sessão", "Mantém a sessão do visitante.", false),
  c("JSESSIONID", "Site (Java)", "necessarios", "Sessão", "Mantém a sessão do visitante.", false),
  c("ASP.NET_SessionId", "Site (.NET)", "necessarios", "Sessão", "Mantém a sessão do visitante.", false),
  c("wordpress_logged_in_*", "WordPress", "necessarios", "Sessão", "Mantém o acesso de quem entrou na área restrita.", false),
  c("wp-settings-*", "WordPress", "funcionais", "1 ano", "Guarda preferências da área administrativa.", false),
  c("consentimento_cookies_*", "Banner de cookies (consultoria)", "necessarios", "12 meses", "Guarda a escolha do visitante sobre cookies (armazenamento local).", false),
];

function casa(padrao: string, nome: string) {
  if (!padrao.includes("*")) return padrao.toLowerCase() === nome.toLowerCase();
  const re = new RegExp(`^${padrao.split("*").map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*")}$`, "i");
  return re.test(nome);
}

export const reconhecer = (nome: string) => COOKIES_CONHECIDOS.find((k) => casa(k.padrao, nome)) ?? null;

/** Preenche o que estiver em branco com o catálogo. */
export function completar(ck: CookieSite): CookieSite {
  const k = reconhecer(ck.nome);
  if (!k) return ck;
  return {
    ...ck,
    fornecedor: ck.fornecedor || k.fornecedor,
    duracao: ck.duracao || k.duracao,
    finalidade: ck.finalidade || k.finalidade,
    pais: ck.pais || k.pais,
  };
}

// ------------------------------------------------------------------ texto livre <-> lista

const CHAVES_CATEGORIA: Record<string, CategoriaCookie> = {
  necessario: "necessarios",
  necessarios: "necessarios",
  essencial: "necessarios",
  essenciais: "necessarios",
  funcional: "funcionais",
  funcionais: "funcionais",
  preferencias: "funcionais",
  estatistica: "estatisticas",
  estatisticas: "estatisticas",
  analitico: "estatisticas",
  analiticos: "estatisticas",
  desempenho: "estatisticas",
  publicidade: "publicidade",
  marketing: "publicidade",
  anuncios: "publicidade",
};
const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export function lerCategoria(s: string | null | undefined): CategoriaCookie | null {
  return s ? (CHAVES_CATEGORIA[semAcento(s)] ?? null) : null;
}

/**
 * Uma linha por cookie: nome; fornecedor; categoria; duração; finalidade; terceiro (sim/não); país.
 * Só o nome é obrigatório: o resto vem do catálogo quando o cookie é conhecido.
 */
export function lerCookies(texto: string): CookieSite[] {
  const vistos = new Set<string>();
  const lista: CookieSite[] = [];
  for (const linha of texto.split("\n")) {
    const p = linha.split(/[;\t]/).map((x) => x.trim());
    const nome = p[0]?.slice(0, 120);
    if (!nome || vistos.has(nome.toLowerCase())) continue;
    vistos.add(nome.toLowerCase());
    const k = reconhecer(nome);
    const terceiro = p[5] ? /^(s|sim|terceiro|x|1)/i.test(p[5]) : (k?.terceiro ?? false);
    lista.push(
      completar({
        nome,
        fornecedor: p[1] || null,
        categoria: lerCategoria(p[2]) ?? k?.categoria ?? "necessarios",
        duracao: p[3] || null,
        finalidade: p[4] || null,
        terceiro,
        pais: p[6] || null,
      }),
    );
  }
  return lista;
}

export const escreverCookies = (lista: CookieSite[]) =>
  lista
    .map((k) => [k.nome, k.fornecedor ?? "", CATEGORIAS_COOKIE[k.categoria].rotulo, k.duracao ?? "", k.finalidade ?? "", k.terceiro ? "sim" : "não", k.pais ?? ""].join("; ").replace(/(; )+$/, ""))
    .join("\n");

/** Assinatura das categorias e cookies: quando muda, o banner pergunta de novo. */
export const assinaturaCookies = (lista: CookieSite[]) =>
  lista
    .map((k) => `${k.nome.toLowerCase()}:${k.categoria}`)
    .sort()
    .join("|");

export const categoriasEmUso = (s: Pick<SiteCookies, "cookies">) => ORDEM_CATEGORIAS.filter((cat) => s.cookies.some((k) => k.categoria === cat));

export function gerarChave() {
  const b = new Uint8Array(12);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(36).padStart(2, "0").slice(-2)).join("");
}

export function normalizarDominio(s: string) {
  return s
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "");
}

/** A origem do pedido pertence ao domínio do site (inclui subdomínios)? */
export function origemDoSite(origem: string | null, dominio: string) {
  if (!origem) return false;
  try {
    const host = new URL(origem).hostname.toLowerCase();
    const d = normalizarDominio(dominio).replace(/^www\./, "");
    return host === d || host.endsWith(`.${d}`);
  } catch {
    return false;
  }
}

// ------------------------------------------------------------------ consentimentos

const dia = (d: string) => d.slice(0, 10);
export const br = (d: string | null) => (d ? dia(d).split("-").reverse().join("/") : "—");
export function somarMeses(data: string, meses: number) {
  const d = new Date(`${dia(data)}T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + meses);
  return d.toISOString().slice(0, 10);
}
export function somarDias(data: string, dias: number) {
  return new Date(Date.parse(`${dia(data)}T12:00:00Z`) + dias * 86_400_000).toISOString().slice(0, 10);
}

export interface ResumoConsentimentos {
  total: number;
  porAcao: Record<AcaoConsentimento, number>;
  /** % de registros que permitiram cada categoria */
  aceite: Record<CategoriaOpcional, number | null>;
  ultimo: string | null;
}

export function resumirConsentimentos(lista: ConsentimentoCookies[]): ResumoConsentimentos {
  const porAcao: Record<AcaoConsentimento, number> = { aceitar_todos: 0, personalizar: 0, rejeitar: 0 };
  for (const r of lista) porAcao[r.acao]++;
  const aceite = Object.fromEntries(
    OPCIONAIS.map((cat) => [cat, lista.length ? Math.round((lista.filter((r) => r.escolhas[cat]).length / lista.length) * 100) : null]),
  ) as Record<CategoriaOpcional, number | null>;
  const ultimo = lista.reduce<string | null>((m, r) => (!m || r.registrado_em > m ? r.registrado_em : m), null);
  return { total: lista.length, porAcao, aceite, ultimo };
}

/** Navegador e sistema, sem versão: o suficiente para o registro e sem identificar o aparelho. */
export function navegadorResumido(ua: string | null) {
  if (!ua) return null;
  const nav = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Outro";
  const so = /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "Outro";
  return `${nav} / ${so}`;
}

/** Valida o corpo enviado pelo banner. */
export function lerRegistro(corpo: unknown, versaoAtual: number): Pick<ConsentimentoCookies, "identificador" | "versao" | "escolhas" | "acao" | "pagina"> | null {
  if (!corpo || typeof corpo !== "object") return null;
  const o = corpo as Record<string, unknown>;
  const id = typeof o.identificador === "string" ? o.identificador.trim() : "";
  if (!/^[a-zA-Z0-9-]{8,64}$/.test(id)) return null;
  const acao = o.acao as AcaoConsentimento;
  if (!(acao in ACOES_CONSENTIMENTO)) return null;
  const e = (o.escolhas ?? {}) as Record<string, unknown>;
  const escolhas = Object.fromEntries(OPCIONAIS.map((cat) => [cat, e[cat] === true])) as Record<CategoriaOpcional, boolean>;
  const versao = Number(o.versao);
  return {
    identificador: id,
    versao: Number.isInteger(versao) && versao > 0 && versao <= versaoAtual ? versao : versaoAtual,
    escolhas,
    acao,
    pagina: typeof o.pagina === "string" ? o.pagina.slice(0, 300) : null,
  };
}

// ------------------------------------------------------------------ situação e pendências

export type SituacaoSite = "inativo" | "sem_cookies" | "sem_registro" | "revisao_vencida" | "pendencias" | "em_dia";
export const SITUACOES_SITE: Record<SituacaoSite, { rotulo: string; tom: Tom }> = {
  inativo: { rotulo: "Banner desligado", tom: "neutro" },
  sem_cookies: { rotulo: "Cookies não cadastrados", tom: "perigo" },
  sem_registro: { rotulo: "Sem registros de visitantes", tom: "alerta" },
  revisao_vencida: { rotulo: "Revisão vencida", tom: "perigo" },
  pendencias: { rotulo: "Com pendências", tom: "alerta" },
  em_dia: { rotulo: "Em dia", tom: "ok" },
};

/** ultimoRegistro: data do consentimento mais recente do site (qualquer período). */
export function pendenciasSite(s: SiteCookies, ultimoRegistro: string | null, hoje: string): string[] {
  const p: string[] = [];
  if (!s.cookies.length) p.push("Cadastre os cookies do site, com categoria, fornecedor, duração e finalidade.");
  const incompletos = s.cookies.filter((k) => !k.fornecedor || !k.duracao || !k.finalidade);
  if (incompletos.length) p.push(`${incompletos.length} ${incompletos.length === 1 ? "cookie sem" : "cookies sem"} fornecedor, duração ou finalidade: ${incompletos.slice(0, 4).map((k) => k.nome).join(", ")}${incompletos.length > 4 ? "…" : ""}.`);
  const fora = [...new Set(s.cookies.filter((k) => k.pais && !/brasil/i.test(k.pais)).map((k) => k.fornecedor ?? k.nome))];
  if (fora.length) p.push(`Fornecedores com dados fora do Brasil (${fora.join(", ")}): confira o registro de transferência internacional (art. 33).`);
  if (s.ativo && s.cookies.length && !ultimoRegistro) p.push("O banner ainda não registrou nenhuma escolha: confira se o script foi instalado no site.");
  if (s.ativo && ultimoRegistro && dia(ultimoRegistro) < somarDias(hoje, -30)) p.push(`Nenhuma escolha registrada desde ${br(ultimoRegistro)}: o script pode ter sido removido do site.`);
  if (!s.revisado_em) p.push("Registre a revisão dos cookies (confirmar no site que a lista está completa).");
  else if (s.proxima_revisao && s.proxima_revisao < hoje) p.push(`Revisão dos cookies vencida desde ${br(s.proxima_revisao)}.`);
  return p;
}

export function situacaoSite(s: SiteCookies, ultimoRegistro: string | null, hoje: string): SituacaoSite {
  if (!s.ativo) return "inativo";
  if (!s.cookies.length) return "sem_cookies";
  if (s.proxima_revisao && s.proxima_revisao < hoje) return "revisao_vencida";
  if (!ultimoRegistro) return "sem_registro";
  return pendenciasSite(s, ultimoRegistro, hoje).length ? "pendencias" : "em_dia";
}

// ------------------------------------------------------------------ política de cookies

const limpo = (s: string | null | undefined) => (s ?? "").replace(/\*\*|\[\[|\]\]/g, "").replace(/\s+/g, " ").trim();

export function textoPolitica(
  s: SiteCookies,
  cliente: Pick<Cliente, "razao_social" | "nome_fantasia" | "encarregado_nome" | "encarregado_email">,
  portal: string | null,
) {
  const nome = limpo(cliente.nome_fantasia ?? cliente.razao_social);
  const l: string[] = [];
  const add = (...x: string[]) => l.push(...x, "");
  add(`# Política de cookies – ${limpo(s.nome)}`);
  add(`**${limpo(cliente.razao_social)}** · ${limpo(s.dominio)} · Versão ${s.versao}${s.revisado_em ? ` · Atualizada em ${br(s.revisado_em)}` : ""}`);
  add("## O que são cookies");
  add(
    "Cookies são pequenos arquivos que o site guarda no seu navegador. Tecnologias parecidas, como o armazenamento local do navegador e os pixels, seguem as mesmas regras desta política. Quando permitem identificar você, as informações que eles guardam são dados pessoais e são tratadas conforme a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018).",
  );
  add("## Como pedimos a sua escolha");
  add(
    `Na primeira visita, um aviso explica o uso de cookies. Os cookies necessários funcionam sempre, porque o site depende deles. Os demais só são ativados se você permitir, por categoria. Você pode aceitar todos, rejeitar os não necessários ou escolher uma a uma, e mudar a escolha quando quiser no botão **Cookies**, no canto da tela. A escolha vale por até ${MESES_VALIDADE_ESCOLHA} meses e é pedida de novo quando os cookies do site mudam.`,
  );
  add("## Categorias e cookies usados");
  for (const cat of categoriasEmUso(s)) {
    const info = CATEGORIAS_COOKIE[cat];
    add(`### ${info.rotulo}`, `${info.descricao} Hipótese legal: ${info.base}.`);
    add(
      s.cookies
        .filter((k) => k.categoria === cat)
        .map(
          (k) =>
            `- **${limpo(k.nome)}** · ${limpo(k.fornecedor) || "[[fornecedor]]"}${k.terceiro ? " (terceiro)" : ""} · ${limpo(k.duracao) || "[[duração]]"} · ${limpo(k.finalidade) || "[[finalidade]]"}${k.pais && !/brasil/i.test(k.pais) ? ` · dados tratados em: ${limpo(k.pais)}` : ""}`,
        )
        .join("\n"),
    );
  }
  if (!s.cookies.length) add("[[Lista de cookies ainda não cadastrada]]");
  const fora = [...new Set(s.cookies.filter((k) => k.pais && !/brasil/i.test(k.pais)).map((k) => limpo(k.fornecedor) || limpo(k.nome)))];
  if (fora.length) {
    add("## Transferência internacional");
    add(`Alguns fornecedores tratam os dados fora do Brasil (${fora.join(", ")}). Essas transferências seguem os mecanismos do art. 33 da LGPD.`);
  }
  add("## Como desligar cookies no navegador");
  add(
    "Além do aviso do site, o seu navegador permite apagar cookies e bloquear cookies de terceiros, nas configurações de privacidade. Bloquear cookies necessários pode fazer partes do site pararem de funcionar.",
  );
  add("## Seus direitos e contato");
  add(
    `Você pode pedir confirmação, acesso, correção, eliminação e informações sobre o uso dos seus dados, e revogar o consentimento (arts. 8º, § 5º, e 18).${cliente.encarregado_nome ? ` Encarregado pelo tratamento de dados pessoais: ${limpo(cliente.encarregado_nome)}${cliente.encarregado_email ? `, ${limpo(cliente.encarregado_email)}` : ""}.` : " [[Encarregado: nome e contato]]"}${portal ? ` Pedidos também podem ser feitos no canal do titular: ${portal}.` : ""}`,
  );
  add(`Controlador: ${nome}.`);
  return l.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
