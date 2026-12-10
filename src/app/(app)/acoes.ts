"use server";
// Ações de formulário (Server Actions). Cada uma valida o mínimo,
// grava pela camada de dados e volta para a lista correspondente.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as dados from "@/lib/dados";
import { gerarSlug } from "@/lib/lgpd";
import type { Risco, SituacaoAcao, SituacaoIncidente, SituacaoSolicitacao } from "@/lib/tipos";

const texto = (f: FormData, campo: string) => String(f.get(campo) ?? "").trim();
const opcional = (f: FormData, campo: string) => texto(f, campo) || null;
const lista = (f: FormData, campo: string) =>
  [
    ...f.getAll(campo).map(String),
    ...texto(f, `${campo}_outros`).split(","),
  ]
    .map((s) => s.trim())
    .filter(Boolean);

export type EstadoForm = { erro?: string } | null;

export async function salvarCliente(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const razao_social = texto(f, "razao_social");
  if (!razao_social) return { erro: "Informe a razão social." };
  const nome_fantasia = opcional(f, "nome_fantasia");
  const cliente = await dados.criarCliente({
    razao_social,
    nome_fantasia,
    cnpj: opcional(f, "cnpj"),
    setor: opcional(f, "setor"),
    encarregado_nome: opcional(f, "encarregado_nome"),
    encarregado_email: opcional(f, "encarregado_email"),
    slug: gerarSlug(texto(f, "slug") || nome_fantasia || razao_social),
    situacao: "implantacao",
  });
  revalidatePath("/", "layout");
  redirect(`/c/${cliente.id}`);
}

export async function salvarProcesso(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  const id = opcional(f, "id") ?? undefined;
  const nome = texto(f, "nome");
  const finalidade = texto(f, "finalidade");
  if (!nome || !finalidade) return { erro: "Nome do processo e finalidade são obrigatórios." };
  if (!texto(f, "base_legal")) return { erro: "Escolha a base legal." };

  await dados.salvarProcesso(
    {
      cliente_id,
      nome,
      area: texto(f, "area"),
      finalidade,
      base_legal: texto(f, "base_legal"),
      categorias_titulares: lista(f, "categorias_titulares"),
      dados_pessoais: lista(f, "dados_pessoais"),
      dados_sensiveis: f.get("dados_sensiveis") === "on",
      compartilhamento: opcional(f, "compartilhamento"),
      retencao: opcional(f, "retencao"),
      transferencia_internacional: f.get("transferencia_internacional") === "on",
      risco: (texto(f, "risco") || "medio") as Risco,
      responsavel: opcional(f, "responsavel"),
    },
    id,
  );
  revalidatePath(`/c/${cliente_id}`, "layout");
  redirect(`/c/${cliente_id}/inventario`);
}

export async function registrarSolicitacao(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  const titular_nome = texto(f, "titular_nome");
  const titular_email = texto(f, "titular_email");
  if (!titular_nome || !titular_email.includes("@")) return { erro: "Informe nome e e-mail do titular." };
  await dados.criarSolicitacao({
    cliente_id,
    titular_nome,
    titular_email,
    tipo: texto(f, "tipo"),
    descricao: opcional(f, "descricao"),
    canal: texto(f, "canal") || "e-mail",
  });
  revalidatePath("/", "layout");
  redirect(`/c/${cliente_id}/titulares`);
}

export async function responderSolicitacao(f: FormData) {
  const id = texto(f, "id");
  const cliente_id = texto(f, "cliente_id");
  await dados.atualizarSolicitacao(id, texto(f, "situacao") as SituacaoSolicitacao, opcional(f, "resposta"));
  revalidatePath("/", "layout");
  redirect(`/c/${cliente_id}/titulares/${id}`);
}

export async function registrarIncidente(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  const titulo = texto(f, "titulo");
  if (!titulo) return { erro: "Descreva o incidente em uma linha." };
  const afetados = texto(f, "titulares_afetados");
  const detectado = texto(f, "detectado_em");
  await dados.criarIncidente({
    cliente_id,
    titulo,
    descricao: opcional(f, "descricao"),
    detectado_em: detectado ? new Date(detectado).toISOString() : new Date().toISOString(),
    gravidade: (texto(f, "gravidade") || "media") as "baixa" | "media" | "alta",
    titulares_afetados: afetados ? Number(afetados) : null,
    dados_afetados: opcional(f, "dados_afetados"),
  });
  revalidatePath("/", "layout");
  redirect(`/c/${cliente_id}/incidentes`);
}

export async function atualizarIncidente(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  await dados.atualizarIncidente(texto(f, "id"), {
    situacao: texto(f, "situacao") as SituacaoIncidente,
    comunicado_anpd: f.get("comunicado_anpd") === "on",
    comunicado_titulares: f.get("comunicado_titulares") === "on",
  });
  revalidatePath("/", "layout");
  redirect(`/c/${cliente_id}/incidentes`);
}

export async function adicionarAcao(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const titulo = texto(f, "titulo");
  if (!titulo) return;
  await dados.criarAcao({
    cliente_id,
    titulo,
    area: opcional(f, "area"),
    prioridade: (texto(f, "prioridade") || "media") as "baixa" | "media" | "alta",
    responsavel: opcional(f, "responsavel"),
    prazo: opcional(f, "prazo"),
  });
  revalidatePath("/", "layout");
}

export async function mudarSituacaoAcao(f: FormData) {
  await dados.atualizarAcao(texto(f, "id"), texto(f, "situacao") as SituacaoAcao);
  revalidatePath("/", "layout");
}
