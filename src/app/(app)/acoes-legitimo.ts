"use server";
// Avaliação de legítimo interesse: criação a partir da operação, edição, aprovação com versão e
// envio das salvaguardas ao plano de ação.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarAcao, listarAcoes, obterCliente, obterProcesso } from "@/lib/dados";
import { avaliacoesLegitimo } from "@/lib/dados/inventario";
import {
  MESES_REVISAO_LEGITIMO,
  PERGUNTAS,
  linhasSalvaguardas,
  pendencias,
  respostasIniciais,
  textoLegitimo,
  tituloAcaoSalvaguarda,
} from "@/lib/legitimo-interesse";
import { diaDe } from "@/lib/relatorio-mensal";
import { somarMeses } from "@/lib/revisao-riscos";
import type { AvaliacaoLegitimoInteresse, ConclusaoLegitimo, RespostaLegitimo } from "@/lib/tipos";
import type { EstadoForm } from "./acoes";
import { opcional, texto } from "./formdata";

const caminho = (clienteId: string, id?: string, sufixo = "") => `/c/${clienteId}/legitimo-interesse${id ? `/${id}${sufixo}` : ""}`;
const dataValida = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const RESPOSTAS: RespostaLegitimo[] = ["sim", "parcial", "nao"];
const CONCLUSOES: ConclusaoLegitimo[] = ["favoravel", "favoravel_salvaguardas", "desfavoravel"];

function atualizar(clienteId: string) {
  revalidatePath(`/c/${clienteId}`, "layout");
  revalidatePath("/", "layout");
}

async function obterDoCliente(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const a = await avaliacoesLegitimo.obter(texto(f, "id"));
  if (!a || a.cliente_id !== cliente_id) throw new Error("Avaliação de legítimo interesse não encontrada.");
  return a;
}

export async function criarAvaliacaoLegitimo(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  if (!(await obterCliente(cliente_id))) return { erro: "Cliente não encontrado." };
  const p = await obterProcesso(texto(f, "processo_id"));
  if (!p || p.cliente_id !== cliente_id) return { erro: "Escolha a operação de tratamento." };
  const agora = new Date().toISOString();
  const nova = await avaliacoesLegitimo.criar({
    cliente_id,
    processo_id: p.id,
    titulo: p.nome,
    interessado: "controlador",
    interesse: p.finalidade || null,
    respostas: respostasIniciais(p),
    salvaguardas: null,
    conclusao: null,
    parecer: null,
    situacao: "rascunho",
    versao: 0,
    aprovado_em: null,
    aprovado_por: null,
    proxima_revisao: null,
    versoes: [],
    acao_ids: [],
    criado_em: agora,
    atualizado_em: agora,
  });
  atualizar(cliente_id);
  redirect(caminho(cliente_id, nova.id, "/editar"));
}

/** Salva sem erros que bloqueiem, para não perder o que foi digitado; a conferência fica para a aprovação. */
export async function salvarAvaliacaoLegitimo(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const a = await obterDoCliente(f);
  const respostas: AvaliacaoLegitimoInteresse["respostas"] = {};
  for (const q of PERGUNTAS) {
    const r = texto(f, `resp_${q.id}`) as RespostaLegitimo;
    respostas[q.id] = { resposta: RESPOSTAS.includes(r) ? r : null, justificativa: opcional(f, `just_${q.id}`) };
  }
  const conclusao = texto(f, "conclusao") as ConclusaoLegitimo;
  await avaliacoesLegitimo.atualizar(a.id, {
    titulo: texto(f, "titulo") || a.titulo,
    interessado: texto(f, "interessado") === "terceiro" ? "terceiro" : "controlador",
    interesse: opcional(f, "interesse"),
    respostas,
    salvaguardas: opcional(f, "salvaguardas"),
    conclusao: CONCLUSOES.includes(conclusao) ? conclusao : null,
    parecer: opcional(f, "parecer"),
    situacao: "rascunho",
    atualizado_em: new Date().toISOString(),
  });
  atualizar(a.cliente_id);
  redirect(caminho(a.cliente_id, a.id));
}

export async function aprovarAvaliacaoLegitimo(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const a = await obterDoCliente(f);
  const faltam = pendencias(a);
  if (faltam.length) return { erro: `Antes de aprovar: ${faltam.join(" ")}` };
  const aprovado_por = texto(f, "aprovado_por");
  if (!aprovado_por) return { erro: "Informe quem aprovou pelo controlador." };
  const aprovado_em = texto(f, "aprovado_em");
  if (!dataValida(aprovado_em)) return { erro: "Informe a data da aprovação." };
  if (aprovado_em > diaDe(new Date())) return { erro: "A data da aprovação não pode estar no futuro." };
  const proxima_revisao = texto(f, "proxima_revisao") || somarMeses(aprovado_em, MESES_REVISAO_LEGITIMO);
  if (!dataValida(proxima_revisao) || proxima_revisao <= aprovado_em) return { erro: "A próxima revisão deve ser depois da aprovação." };
  const [cliente, processo] = await Promise.all([obterCliente(a.cliente_id), obterProcesso(a.processo_id)]);
  const versao = a.versao + 1;
  const aprovada = { ...a, situacao: "aprovado" as const, versao, aprovado_em, aprovado_por, proxima_revisao };
  await avaliacoesLegitimo.atualizar(a.id, {
    situacao: "aprovado",
    versao,
    aprovado_em,
    aprovado_por,
    proxima_revisao,
    versoes: [...a.versoes, { versao, aprovado_em, aprovado_por, conteudo: textoLegitimo(aprovada, cliente!, processo) }],
    atualizado_em: new Date().toISOString(),
  });
  atualizar(a.cliente_id);
  redirect(caminho(a.cliente_id, a.id));
}

export async function enviarSalvaguardasAoPlano(f: FormData) {
  const a = await obterDoCliente(f);
  const noPlano = new Set((await listarAcoes(a.cliente_id)).map((x) => x.titulo));
  const ids: string[] = [];
  for (const l of linhasSalvaguardas(a.salvaguardas)) {
    const titulo = tituloAcaoSalvaguarda(l);
    if (noPlano.has(titulo)) continue;
    ids.push(await criarAcao({ cliente_id: a.cliente_id, titulo, area: "Legítimo interesse", prioridade: "media", responsavel: null, prazo: null }));
  }
  if (ids.length) await avaliacoesLegitimo.atualizar(a.id, { acao_ids: [...a.acao_ids, ...ids] });
  atualizar(a.cliente_id);
  redirect(caminho(a.cliente_id, a.id));
}

export async function excluirAvaliacaoLegitimo(f: FormData) {
  const a = await obterDoCliente(f);
  await avaliacoesLegitimo.excluir(a.id);
  atualizar(a.cliente_id);
  redirect(caminho(a.cliente_id));
}
