"use server";
// Ações da biblioteca de documentos: gerar a partir de modelo, editar, revisar, aprovar e excluir.
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { listarProcessos, obterCliente } from "@/lib/dados";
import { compartilhamentos, documentos, fornecedores, sistemas } from "@/lib/dados/inventario";
import { modeloDocumento, type ModeloDocumento } from "@/lib/documentos/modelos";
import type { Cliente, Documento } from "@/lib/tipos";
import type { EstadoForm } from "./acoes";
import { opcional, texto } from "./formdata";

type Estado = { erro?: string; aviso?: string } | null;

async function enderecoPortal(slug: string) {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return host ? `${proto}://${host}/portal/${slug}` : `/portal/${slug}`;
}

async function gerarConteudo(modelo: ModeloDocumento, cliente: Cliente, p: Record<string, string>) {
  const [processos, listaComp, listaForn, listaSis] = await Promise.all([
    listarProcessos(cliente.id),
    compartilhamentos.listar(cliente.id),
    fornecedores.listar(cliente.id),
    sistemas.listar(cliente.id),
  ]);
  return modelo.gerar({
    cliente,
    p,
    processos,
    compartilhamentos: listaComp,
    fornecedores: listaForn,
    sistemas: listaSis,
    portal: await enderecoPortal(cliente.slug),
  });
}

const lerParametros = (modelo: ModeloDocumento, f: FormData) =>
  Object.fromEntries(modelo.parametros.map((p) => [p.id, String(f.get(`p_${p.id}`) ?? "").trim().slice(0, 2000)]));

async function documentoDoCliente(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const doc = await documentos.obter(texto(f, "id"));
  if (!doc || doc.cliente_id !== cliente_id) throw new Error("Documento não encontrado.");
  return doc;
}

const caminho = (d: Pick<Documento, "cliente_id" | "id">) => `/c/${d.cliente_id}/documentos/${d.id}`;
const agora = () => new Date().toISOString();

export async function criarDocumento(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente = await obterCliente(texto(f, "cliente_id"));
  if (!cliente) return { erro: "Cliente não encontrado." };
  const modelo = modeloDocumento(texto(f, "modelo"));
  if (!modelo) return { erro: "Modelo não encontrado." };
  const parametros = lerParametros(modelo, f);
  const doc = await documentos.criar({
    cliente_id: cliente.id,
    modelo: modelo.id,
    titulo: texto(f, "titulo") || modelo.nome,
    codigo: opcional(f, "codigo"),
    parametros,
    conteudo: await gerarConteudo(modelo, cliente, parametros),
    situacao: "rascunho",
    versao: 0,
    aprovado_em: null,
    aprovado_por: null,
    proxima_revisao: null,
    versoes: [],
    criado_em: agora(),
    atualizado_em: agora(),
  });
  revalidatePath(`/c/${cliente.id}`, "layout");
  redirect(caminho(doc));
}

/** Salva título, código e texto. Alterar um documento aprovado abre uma nova versão em rascunho. */
export async function salvarDocumento(_e: Estado, f: FormData): Promise<Estado> {
  const doc = await documentoDoCliente(f);
  const titulo = texto(f, "titulo");
  if (!titulo) return { erro: "Informe o título." };
  const conteudo = String(f.get("conteudo") ?? "").replace(/\r\n?/g, "\n").trimEnd().slice(0, 200_000);
  if (!conteudo.trim()) return { erro: "O documento está vazio." };
  const mudouTexto = conteudo !== doc.conteudo;
  await documentos.atualizar(doc.id, {
    titulo,
    codigo: opcional(f, "codigo"),
    conteudo,
    situacao: mudouTexto && doc.situacao !== "rascunho" ? "rascunho" : doc.situacao,
    atualizado_em: agora(),
  });
  revalidatePath(`/c/${doc.cliente_id}`, "layout");
  const hora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
  return { aviso: mudouTexto && doc.situacao === "aprovado" ? `Salvo às ${hora}. A versão ${doc.versao + 1} está em rascunho.` : `Salvo às ${hora}.` };
}

/** Gera o texto de novo a partir do modelo e do registro atual, substituindo o texto em edição. */
export async function regerarDocumento(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const doc = await documentoDoCliente(f);
  const modelo = modeloDocumento(doc.modelo);
  const cliente = await obterCliente(doc.cliente_id);
  if (!modelo || !cliente) return { erro: "Este documento não veio de um modelo." };
  const parametros = lerParametros(modelo, f);
  await documentos.atualizar(doc.id, {
    parametros,
    conteudo: await gerarConteudo(modelo, cliente, parametros),
    situacao: "rascunho",
    atualizado_em: agora(),
  });
  revalidatePath(`/c/${doc.cliente_id}`, "layout");
  redirect(caminho(doc));
}

export async function enviarParaRevisao(f: FormData) {
  const doc = await documentoDoCliente(f);
  await documentos.atualizar(doc.id, { situacao: "em_revisao", atualizado_em: agora() });
  revalidatePath(`/c/${doc.cliente_id}`, "layout");
  redirect(caminho(doc));
}

export async function voltarParaRascunho(f: FormData) {
  const doc = await documentoDoCliente(f);
  await documentos.atualizar(doc.id, { situacao: "rascunho", atualizado_em: agora() });
  revalidatePath(`/c/${doc.cliente_id}`, "layout");
  redirect(caminho(doc));
}

export async function aprovarDocumento(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const doc = await documentoDoCliente(f);
  const aprovado_por = texto(f, "aprovado_por");
  if (!aprovado_por) return { erro: "Informe quem aprovou (nome e cargo)." };
  const data = texto(f, "aprovado_em");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return { erro: "Informe a data da aprovação." };
  const meses = Number(texto(f, "revisao_meses")) || modeloDocumento(doc.modelo)?.revisaoMeses || 12;
  const aprovado_em = new Date(`${data}T12:00:00-03:00`).toISOString();
  const revisao = new Date(`${data}T12:00:00-03:00`);
  revisao.setMonth(revisao.getMonth() + meses);
  const versao = doc.versao + 1;
  await documentos.atualizar(doc.id, {
    situacao: "aprovado",
    versao,
    aprovado_em,
    aprovado_por,
    proxima_revisao: revisao.toISOString().slice(0, 10),
    versoes: [...doc.versoes, { versao, aprovado_em, aprovado_por, alteracoes: opcional(f, "alteracoes"), conteudo: doc.conteudo }],
    atualizado_em: agora(),
  });
  revalidatePath(`/c/${doc.cliente_id}`, "layout");
  redirect(caminho(doc));
}

/** Revisão periódica sem mudança de texto: mantém a versão e renova o prazo. */
export async function confirmarRevisao(f: FormData) {
  const doc = await documentoDoCliente(f);
  if (doc.situacao !== "aprovado") return;
  const meses = modeloDocumento(doc.modelo)?.revisaoMeses ?? 12;
  const revisao = new Date();
  revisao.setMonth(revisao.getMonth() + meses);
  await documentos.atualizar(doc.id, { proxima_revisao: revisao.toISOString().slice(0, 10), atualizado_em: agora() });
  revalidatePath(`/c/${doc.cliente_id}`, "layout");
  redirect(caminho(doc));
}

export async function excluirDocumento(f: FormData) {
  const doc = await documentoDoCliente(f);
  await documentos.excluir(doc.id);
  revalidatePath(`/c/${doc.cliente_id}`, "layout");
  redirect(`/c/${doc.cliente_id}/documentos`);
}
