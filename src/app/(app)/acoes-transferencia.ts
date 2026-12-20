"use server";
// Transferências internacionais: registro a partir dos indícios do inventário, edição com mecanismo
// do art. 33 e verificação, e envio das medidas ao plano de ação.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarAcao, listarAcoes, obterCliente, obterProcesso } from "@/lib/dados";
import { compartilhamentos, fornecedores, sistemas, transferencias } from "@/lib/dados/inventario";
import { MECANISMOS, MESES_REVISAO_TRANSFERENCIA, PERGUNTAS_TRANSFERENCIA, linhasMedidas, tituloAcaoMedida } from "@/lib/transferencia";
import { somarMeses } from "@/lib/revisao-riscos";
import type { TransferenciaInternacional } from "@/lib/tipos";
import type { EstadoForm } from "./acoes";
import { opcional, texto } from "./formdata";

const caminho = (clienteId: string, id?: string, sufixo = "") => `/c/${clienteId}/transferencias${id ? `/${id}${sufixo}` : ""}`;
const dataValida = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const data = (f: FormData, campo: string) => (dataValida(texto(f, campo)) ? texto(f, campo) : null);

function atualizar(clienteId: string) {
  revalidatePath(`/c/${clienteId}`, "layout");
  revalidatePath("/", "layout");
}

async function obterDoCliente(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const t = await transferencias.obter(texto(f, "id"));
  if (!t || t.cliente_id !== cliente_id) throw new Error("Transferência não encontrada.");
  return t;
}

/** Cria o registro já preenchido com o que o inventário sabe (operação, sistema ou uso compartilhado). */
export async function criarTransferencia(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  if (!(await obterCliente(cliente_id))) throw new Error("Cliente não encontrado.");
  const processo = opcional(f, "processo_id") ? await obterProcesso(texto(f, "processo_id")) : null;
  const sistema = opcional(f, "sistema_id") ? await sistemas.obter(texto(f, "sistema_id")) : null;
  const uso = opcional(f, "compartilhamento_id") ? await compartilhamentos.obter(texto(f, "compartilhamento_id")) : null;
  const p = processo?.cliente_id === cliente_id ? processo : null;
  const s = sistema?.cliente_id === cliente_id ? sistema : null;
  const c = uso?.cliente_id === cliente_id ? uso : null;
  const processoDoUso = c?.processo_id ? await obterProcesso(c.processo_id) : null;
  const base = p ?? processoDoUso;
  const agora = new Date().toISOString();
  const nova = await transferencias.criar({
    cliente_id,
    processo_ids: base ? [base.id] : [],
    destinatario: c?.destino ?? s?.responsavel_ambiente ?? p?.compartilhamento ?? "Destinatário a definir",
    fornecedor_id: null,
    sistema_id: s?.id ?? null,
    paises: s?.localizacao && !/brasil/i.test(s.localizacao) ? s.localizacao : null,
    papel_destinatario: "operador",
    dados: c?.dados ?? (base ? base.dados_pessoais.join(", ") : null),
    dados_sensiveis: c?.dados_sensiveis ?? base?.dados_sensiveis ?? false,
    finalidade: base?.finalidade ?? null,
    mecanismo: null,
    mecanismo_detalhe: null,
    instrumento_em: null,
    respostas: { registro: { resposta: base ? "sim" : null, observacao: base ? `Registrada em “${base.nome}”.` : null } },
    medidas: null,
    conclusao: null,
    avaliado_em: null,
    avaliado_por: null,
    proxima_revisao: null,
    acao_ids: [],
    criado_em: agora,
    atualizado_em: agora,
  });
  atualizar(cliente_id);
  redirect(caminho(cliente_id, nova.id, "/editar"));
}

/** Salva sem bloquear; o que falta aparece como pendência na ficha. */
export async function salvarTransferencia(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const t = await obterDoCliente(f);
  const respostas: TransferenciaInternacional["respostas"] = {};
  for (const q of PERGUNTAS_TRANSFERENCIA) {
    const r = texto(f, `resp_${q.id}`);
    respostas[q.id] = { resposta: r === "sim" || r === "parcial" || r === "nao" ? r : null, observacao: opcional(f, `obs_${q.id}`) };
  }
  const fornecedor_id = opcional(f, "fornecedor_id");
  const sistema_id = opcional(f, "sistema_id");
  const [fo, si] = await Promise.all([fornecedor_id ? fornecedores.obter(fornecedor_id) : null, sistema_id ? sistemas.obter(sistema_id) : null]);
  const avaliado_em = data(f, "avaliado_em");
  const mec = texto(f, "mecanismo");
  const papel = texto(f, "papel_destinatario");
  await transferencias.atualizar(t.id, {
    destinatario: texto(f, "destinatario") || t.destinatario,
    processo_ids: f.getAll("processo_ids").map(String),
    fornecedor_id: fo?.cliente_id === t.cliente_id ? fo.id : null,
    sistema_id: si?.cliente_id === t.cliente_id ? si.id : null,
    paises: opcional(f, "paises"),
    papel_destinatario: papel === "operador" || papel === "controlador" ? papel : null,
    dados: opcional(f, "dados"),
    dados_sensiveis: f.get("dados_sensiveis") === "on",
    finalidade: opcional(f, "finalidade"),
    mecanismo: MECANISMOS.some((m) => m.id === mec) ? mec : null,
    mecanismo_detalhe: opcional(f, "mecanismo_detalhe"),
    instrumento_em: data(f, "instrumento_em"),
    respostas,
    medidas: opcional(f, "medidas"),
    conclusao: opcional(f, "conclusao"),
    avaliado_em,
    avaliado_por: opcional(f, "avaliado_por"),
    proxima_revisao: data(f, "proxima_revisao") ?? (avaliado_em ? somarMeses(avaliado_em, MESES_REVISAO_TRANSFERENCIA) : null),
    atualizado_em: new Date().toISOString(),
  });
  atualizar(t.cliente_id);
  redirect(caminho(t.cliente_id, t.id));
}

export async function enviarMedidasTransferencia(f: FormData) {
  const t = await obterDoCliente(f);
  const noPlano = new Set((await listarAcoes(t.cliente_id)).map((a) => a.titulo));
  const ids: string[] = [];
  for (const l of linhasMedidas(t.medidas)) {
    const titulo = tituloAcaoMedida(l);
    if (noPlano.has(titulo)) continue;
    ids.push(await criarAcao({ cliente_id: t.cliente_id, titulo, area: "Transferência internacional", prioridade: t.dados_sensiveis ? "alta" : "media", responsavel: null, prazo: null }));
  }
  if (ids.length) await transferencias.atualizar(t.id, { acao_ids: [...t.acao_ids, ...ids] });
  atualizar(t.cliente_id);
  redirect(caminho(t.cliente_id, t.id));
}

export async function excluirTransferencia(f: FormData) {
  const t = await obterDoCliente(f);
  await transferencias.excluir(t.id);
  atualizar(t.cliente_id);
  redirect(caminho(t.cliente_id));
}
