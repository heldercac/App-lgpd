"use server";
// Cookies e consentimento: cadastro dos sites, lista de cookies, texto do banner e revisão anual.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { obterCliente } from "@/lib/dados";
import { listarConsentimentos } from "@/lib/dados/cookies";
import { sitesCookies } from "@/lib/dados/inventario";
import { MESES_REVISAO_COOKIES, POSICOES_BANNER, assinaturaCookies, bannerPadrao, gerarChave, lerCookies, normalizarDominio, somarMeses } from "@/lib/cookies";
import type { BannerCookies } from "@/lib/tipos";
import type { EstadoForm } from "./acoes";
import { opcional, texto } from "./formdata";

const caminho = (clienteId: string, id?: string) => `/c/${clienteId}/cookies${id ? `/${id}` : ""}`;
const hoje = () => new Date().toISOString().slice(0, 10);

function atualizar(clienteId: string) {
  revalidatePath(`/c/${clienteId}`, "layout");
  revalidatePath("/", "layout");
}

async function obterDoCliente(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const s = await sitesCookies.obter(texto(f, "id"));
  if (!s || s.cliente_id !== cliente_id) throw new Error("Site não encontrado.");
  return s;
}

export async function criarSite(f: FormData) {
  const cliente = await obterCliente(texto(f, "cliente_id"));
  if (!cliente) throw new Error("Cliente não encontrado.");
  const agora = new Date().toISOString();
  const chave = gerarChave();
  const s = await sitesCookies.criar({
    cliente_id: cliente.id,
    nome: "Site",
    dominio: "",
    chave,
    ativo: true,
    banner: bannerPadrao(cliente),
    cookies: lerCookies(`consentimento_cookies_${chave}`),
    versao: 1,
    assinatura: "",
    revisado_em: null,
    proxima_revisao: null,
    criado_em: agora,
    atualizado_em: agora,
  });
  atualizar(cliente.id);
  redirect(`${caminho(cliente.id, s.id)}/editar`);
}

export async function salvarSite(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const s = await obterDoCliente(f).catch(() => null);
  if (!s) return { erro: "Site não encontrado." };
  const dominio = normalizarDominio(texto(f, "dominio"));
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(dominio)) return { erro: "Informe o domínio do site, por exemplo: www.empresa.com.br" };
  const cor = texto(f, "cor");
  const posicao = texto(f, "posicao");
  const politica = opcional(f, "politica_url");
  if (politica && !/^https?:\/\//.test(politica)) return { erro: "O link da política deve começar com https://" };
  const banner: BannerCookies = {
    titulo: texto(f, "titulo").slice(0, 80) || "Sua privacidade",
    texto: texto(f, "texto").slice(0, 700) || s.banner.texto,
    posicao: posicao in POSICOES_BANNER ? (posicao as BannerCookies["posicao"]) : "rodape",
    cor: /^#[0-9a-f]{6}$/i.test(cor) ? cor : s.banner.cor,
    politica_url: politica,
  };
  const cookies = lerCookies(texto(f, "cookies"));
  const assinatura = assinaturaCookies(cookies);
  // cookies ou categorias mudaram depois da primeira publicação: o banner pergunta de novo a todos
  const versao = s.assinatura && assinatura !== s.assinatura ? s.versao + 1 : s.versao;
  await sitesCookies.atualizar(s.id, {
    nome: texto(f, "nome") && texto(f, "nome") !== "Site" ? texto(f, "nome") : dominio,
    dominio,
    ativo: f.get("ativo") === "on",
    banner,
    cookies,
    assinatura,
    versao,
    atualizado_em: new Date().toISOString(),
  });
  atualizar(s.cliente_id);
  redirect(caminho(s.cliente_id, s.id));
}

/** Confirma que a lista de cookies foi conferida no site; próxima revisão em 12 meses. */
export async function registrarRevisaoCookies(f: FormData) {
  const s = await obterDoCliente(f);
  const d = hoje();
  await sitesCookies.atualizar(s.id, { revisado_em: d, proxima_revisao: somarMeses(d, MESES_REVISAO_COOKIES), atualizado_em: new Date().toISOString() });
  atualizar(s.cliente_id);
  redirect(caminho(s.cliente_id, s.id));
}

/** Só sem registros: os consentimentos são a prova exigida do controlador (art. 8º, § 2º). */
export async function excluirSite(f: FormData) {
  const s = await obterDoCliente(f);
  if ((await listarConsentimentos(s.cliente_id, "2000-01-01", s.id)).length) throw new Error("O site tem registros de consentimento: desligue o banner em vez de excluir.");
  await sitesCookies.excluir(s.id);
  atualizar(s.cliente_id);
  redirect(caminho(s.cliente_id));
}
