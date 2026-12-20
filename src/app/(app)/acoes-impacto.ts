"use server";
// Relatório de impacto à proteção de dados pessoais: rascunho montado com o registro, edição,
// aprovação com versão e envio das medidas planejadas ao plano de ação.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarAcao, listarAcoes, listarProcessos, obterCliente } from "@/lib/dados";
import { compartilhamentos, fornecedores, relatoriosImpacto, sistemas } from "@/lib/dados/inventario";
import {
  CATALOGO_RISCOS,
  CRITERIOS_ALTO_RISCO,
  MESES_REVISAO_IMPACTO,
  MOTIVOS_IMPACTO,
  medidasParaPlano,
  nivelInerente,
  pendencias,
  rascunhoInicial,
  textoImpacto,
  tituloAcao,
} from "@/lib/impacto";
import { diaDe } from "@/lib/relatorio-mensal";
import { somarMeses } from "@/lib/revisao-riscos";
import type { RiscoImpacto } from "@/lib/tipos";
import type { EstadoForm } from "./acoes";
import { opcional, texto } from "./formdata";

const caminho = (clienteId: string, id?: string, sufixo = "") => `/c/${clienteId}/impacto${id ? `/${id}${sufixo}` : ""}`;
const dataValida = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const nota = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 5 ? v : null);
const txt = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

function atualizar(clienteId: string) {
  revalidatePath(`/c/${clienteId}`, "layout");
  revalidatePath("/", "layout");
}

async function obterDoCliente(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const r = await relatoriosImpacto.obter(texto(f, "id"));
  if (!r || r.cliente_id !== cliente_id) throw new Error("Relatório de impacto não encontrado.");
  return r;
}

/** Lê a lista de riscos enviada pelo editor (JSON) e descarta o que não for válido. */
function lerRiscos(bruto: string): RiscoImpacto[] {
  let dados: unknown;
  try {
    dados = JSON.parse(bruto || "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(dados)) return [];
  return dados
    .map((x: Record<string, unknown>, i): RiscoImpacto => ({
      id: txt(x.id) ?? `r${i}`,
      origem: CATALOGO_RISCOS.some((c) => c.id === x.origem) ? String(x.origem) : "livre",
      descricao: txt(x.descricao) ?? "",
      causa: txt(x.causa),
      impacto: nota(x.impacto),
      probabilidade: nota(x.probabilidade),
      medidas: txt(x.medidas),
      medidas_situacao: x.medidas_situacao === "adotadas" ? "adotadas" : "planejadas",
      impacto_residual: nota(x.impacto_residual),
      probabilidade_residual: nota(x.probabilidade_residual),
      responsavel: txt(x.responsavel),
      prazo: typeof x.prazo === "string" && dataValida(x.prazo) ? x.prazo : null,
    }))
    .filter((x) => x.descricao);
}

export async function criarRelatorioImpacto(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  const cliente = await obterCliente(cliente_id);
  if (!cliente) return { erro: "Cliente não encontrado." };
  const escolhidos = f.getAll("processo_ids").map(String);
  const [todos, sis, forn, comp] = await Promise.all([
    listarProcessos(cliente_id),
    sistemas.listar(cliente_id),
    fornecedores.listar(cliente_id),
    compartilhamentos.listar(cliente_id),
  ]);
  const processos = todos.filter((p) => escolhidos.includes(p.id));
  if (!processos.length) return { erro: "Escolha ao menos uma operação de tratamento." };
  const agora = new Date().toISOString();
  const novo = await relatoriosImpacto.criar({
    cliente_id,
    titulo: texto(f, "titulo") || processos.map((p) => p.nome).join(" e "),
    codigo: opcional(f, "codigo"),
    processo_ids: processos.map((p) => p.id),
    ...rascunhoInicial({ cliente, processos, sistemas: sis, fornecedores: forn, compartilhamentos: comp }),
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
  redirect(caminho(cliente_id, novo.id, "/editar"));
}

export async function salvarRelatorioImpacto(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const r = await obterDoCliente(f);
  // Sem erros que bloqueiem: o formulário é longo e o React limpa o que foi digitado quando a ação devolve erro.
  // Título ou operações em branco mantêm o valor anterior.
  const titulo = texto(f, "titulo") || r.titulo;
  const marcadas = f.getAll("processo_ids").map(String);
  const processo_ids = marcadas.length ? marcadas : r.processo_ids;
  const motivos = f.getAll("motivos").map(String).filter((m) => MOTIVOS_IMPACTO.some((x) => x.id === m));
  const criterios = f.getAll("criterios").map(String).filter((c) => CRITERIOS_ALTO_RISCO.some((x) => x.id === c));
  await relatoriosImpacto.atualizar(r.id, {
    titulo,
    codigo: opcional(f, "codigo"),
    processo_ids,
    motivos,
    criterios,
    natureza: opcional(f, "natureza"),
    escopo: opcional(f, "escopo"),
    contexto: opcional(f, "contexto"),
    finalidade: opcional(f, "finalidade"),
    necessidade: opcional(f, "necessidade"),
    seguranca: opcional(f, "seguranca"),
    partes_consultadas: opcional(f, "partes_consultadas"),
    riscos: lerRiscos(texto(f, "riscos")),
    conclusao: opcional(f, "conclusao"),
    parecer_encarregado: opcional(f, "parecer_encarregado"),
    // Alterar um relatório aprovado abre nova versão em rascunho; a aprovada fica no histórico
    situacao: r.situacao === "aprovado" ? "rascunho" : r.situacao,
    atualizado_em: new Date().toISOString(),
  });
  atualizar(r.cliente_id);
  redirect(caminho(r.cliente_id, r.id));
}

export async function mudarSituacaoImpacto(f: FormData) {
  const r = await obterDoCliente(f);
  const nova = texto(f, "situacao");
  if (nova === "em_revisao" || nova === "rascunho") await relatoriosImpacto.atualizar(r.id, { situacao: nova, atualizado_em: new Date().toISOString() });
  atualizar(r.cliente_id);
  redirect(caminho(r.cliente_id, r.id));
}

export async function aprovarRelatorioImpacto(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const r = await obterDoCliente(f);
  const faltam = pendencias(r);
  if (faltam.length) return { erro: `Antes de aprovar: ${faltam.join(" ")}` };
  const aprovado_por = texto(f, "aprovado_por");
  if (!aprovado_por) return { erro: "Informe quem aprovou pelo controlador." };
  const aprovado_em = texto(f, "aprovado_em");
  if (!dataValida(aprovado_em)) return { erro: "Informe a data da aprovação." };
  if (aprovado_em > diaDe(new Date())) return { erro: "A data da aprovação não pode estar no futuro." };
  const proxima_revisao = texto(f, "proxima_revisao") || somarMeses(aprovado_em, MESES_REVISAO_IMPACTO);
  if (!dataValida(proxima_revisao) || proxima_revisao <= aprovado_em) return { erro: "A próxima revisão deve ser depois da aprovação." };
  const cliente = (await obterCliente(r.cliente_id))!;
  const processos = await listarProcessos(r.cliente_id);
  const versao = r.versao + 1;
  const aprovado = { ...r, situacao: "aprovado" as const, versao, aprovado_em, aprovado_por, proxima_revisao };
  await relatoriosImpacto.atualizar(r.id, {
    situacao: "aprovado",
    versao,
    aprovado_em,
    aprovado_por,
    proxima_revisao,
    versoes: [...r.versoes, { versao, aprovado_em, aprovado_por, conteudo: textoImpacto(aprovado, cliente, processos) }],
    atualizado_em: new Date().toISOString(),
  });
  atualizar(r.cliente_id);
  redirect(caminho(r.cliente_id, r.id));
}

/** Medidas planejadas viram ações do plano (as já enviadas são reconhecidas pelo título). */
export async function enviarMedidasAoPlano(f: FormData) {
  const r = await obterDoCliente(f);
  const noPlano = new Set((await listarAcoes(r.cliente_id)).map((a) => a.titulo));
  const ids: string[] = [];
  for (const x of medidasParaPlano(r, noPlano)) {
    const n = nivelInerente(x);
    ids.push(
      await criarAcao({
        cliente_id: r.cliente_id,
        titulo: tituloAcao(x),
        area: "Relatório de impacto",
        prioridade: n === "alto" ? "alta" : n === "medio" ? "media" : "baixa",
        responsavel: x.responsavel,
        prazo: x.prazo,
      }),
    );
  }
  if (ids.length) await relatoriosImpacto.atualizar(r.id, { acao_ids: [...r.acao_ids, ...ids] });
  atualizar(r.cliente_id);
  redirect(caminho(r.cliente_id, r.id));
}

export async function excluirRelatorioImpacto(f: FormData) {
  const r = await obterDoCliente(f);
  await relatoriosImpacto.excluir(r.id);
  atualizar(r.cliente_id);
  redirect(caminho(r.cliente_id));
}
