"use server";
// Ações educativas (arts. 41, § 2º, III, e 50): cadastro, registro de presença e de eficácia,
// reforço enviado ao plano de ação e planejamento da próxima edição.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarAcao, listarAcoes, listarProcessos, obterCliente } from "@/lib/dados";
import { acoesEducativas } from "@/lib/dados/inventario";
import {
  DIAS_EFICACIA,
  MESES_RECICLAGEM,
  MODALIDADES,
  RESULTADOS_EFICACIA,
  TEMAS,
  TIPOS_ACAO,
  lerParticipantes,
  pautaSugerida,
  somarDias,
  somarMeses,
  tituloAcaoReforco,
} from "@/lib/acoes-educativas";
import type { AcaoEducativa, ResultadoEficacia, SituacaoAcaoEducativa, TipoAcaoEducativa } from "@/lib/tipos";
import type { EstadoForm } from "./acoes";
import { opcional, texto } from "./formdata";

const caminho = (clienteId: string, id?: string) => `/c/${clienteId}/acoes-educativas${id ? `/${id}` : ""}`;
const dataValida = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const data = (f: FormData, campo: string) => (dataValida(texto(f, campo)) ? texto(f, campo) : null);

function atualizar(clienteId: string) {
  revalidatePath(`/c/${clienteId}`, "layout");
  revalidatePath("/", "layout");
}

async function obterDoCliente(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const a = await acoesEducativas.obter(texto(f, "id"));
  if (!a || a.cliente_id !== cliente_id) throw new Error("Ação educativa não encontrada.");
  return a;
}

/** Cria ou atualiza. Grava mesmo incompleta: o que falta aparece como pendência na ficha. */
export async function salvarAcaoEducativa(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  if (!(await obterCliente(cliente_id))) return { erro: "Cliente não encontrado." };
  const id = opcional(f, "id");
  const atual = id ? await acoesEducativas.obter(id) : null;
  if (id && (!atual || atual.cliente_id !== cliente_id)) return { erro: "Ação educativa não encontrada." };

  const tipoLido = texto(f, "tipo");
  const tipo: TipoAcaoEducativa = tipoLido in TIPOS_ACAO ? (tipoLido as TipoAcaoEducativa) : "especifica";
  const temas = f.getAll("temas").map(String).filter((t) => TEMAS.some((x) => x.id === t));
  const areas = [...new Set([...f.getAll("areas").map(String), ...texto(f, "areas_outros").split(",")].map((a) => a.trim()).filter(Boolean))];
  const situacaoLida = texto(f, "situacao");
  const situacao: SituacaoAcaoEducativa = situacaoLida === "realizada" || situacaoLida === "cancelada" ? situacaoLida : "planejada";
  const modalidade = texto(f, "modalidade");
  const dataAcao = data(f, "data");
  const duracao = Number(texto(f, "duracao_min"));
  const resultado = texto(f, "eficacia_resultado");
  const participantes = [...lerParticipantes(texto(f, "presentes"), true), ...lerParticipantes(texto(f, "ausentes"), false)];

  let conteudo = opcional(f, "conteudo");
  if (!conteudo && temas.length) conteudo = pautaSugerida(temas, areas, await listarProcessos(cliente_id));

  const dados: Omit<AcaoEducativa, "id" | "criado_em" | "acao_ids"> = {
    cliente_id,
    titulo: texto(f, "titulo") || `${TIPOS_ACAO[tipo].rotulo}${areas.length ? ` · ${areas.join(", ")}` : ""}`,
    tipo,
    temas,
    areas,
    publico: opcional(f, "publico"),
    modalidade: modalidade in MODALIDADES ? (modalidade as AcaoEducativa["modalidade"]) : null,
    instrutor: opcional(f, "instrutor"),
    data: dataAcao,
    duracao_min: Number.isFinite(duracao) && duracao > 0 ? Math.round(duracao) : null,
    conteudo,
    material_url: opcional(f, "material_url"),
    participantes,
    confidencialidade: f.get("confidencialidade") === "on",
    situacao,
    eficacia_prevista: data(f, "eficacia_prevista") ?? (situacao === "realizada" && dataAcao && tipo !== "comunicado" ? somarDias(dataAcao, DIAS_EFICACIA) : null),
    eficacia_em: data(f, "eficacia_em"),
    eficacia_resultado: resultado in RESULTADOS_EFICACIA ? (resultado as ResultadoEficacia) : null,
    eficacia_metodo: opcional(f, "eficacia_metodo"),
    eficacia_observacao: opcional(f, "eficacia_observacao"),
    atualizado_em: new Date().toISOString(),
  };
  if (dados.eficacia_resultado && !dados.eficacia_em) dados.eficacia_em = new Date().toISOString().slice(0, 10);

  let destino: string;
  if (atual) {
    await acoesEducativas.atualizar(atual.id, dados);
    destino = atual.id;
  } else {
    destino = (await acoesEducativas.criar({ ...dados, acao_ids: [], criado_em: dados.atualizado_em })).id;
  }
  atualizar(cliente_id);
  redirect(caminho(cliente_id, destino));
}

/** Eficácia parcial ou não eficaz: reforço vai para o plano de ação. */
export async function enviarReforcoAoPlano(f: FormData) {
  const a = await obterDoCliente(f);
  const titulo = tituloAcaoReforco(a);
  const noPlano = (await listarAcoes(a.cliente_id)).some((x) => x.titulo === titulo);
  if (!noPlano) {
    const hoje = new Date().toISOString().slice(0, 10);
    const id = await criarAcao({
      cliente_id: a.cliente_id,
      titulo,
      area: a.areas.length === 1 ? a.areas[0] : "Ações educativas",
      prioridade: a.eficacia_resultado === "nao_eficaz" ? "alta" : "media",
      responsavel: a.instrutor,
      prazo: somarDias(hoje, 30),
    });
    await acoesEducativas.atualizar(a.id, { acao_ids: [...a.acao_ids, id] });
  }
  atualizar(a.cliente_id);
  redirect(caminho(a.cliente_id, a.id));
}

/** Cria a próxima edição (12 meses depois), já planejada, com o mesmo público e temas. */
export async function planejarProxima(f: FormData) {
  const a = await obterDoCliente(f);
  const base = a.data ?? new Date().toISOString().slice(0, 10);
  const agora = new Date().toISOString();
  const copia: Partial<AcaoEducativa> = { ...a };
  delete copia.id;
  const nova = await acoesEducativas.criar({
    ...(copia as Omit<AcaoEducativa, "id">),
    tipo: a.tipo === "integracao" ? "reciclagem" : a.tipo,
    data: somarMeses(base, MESES_RECICLAGEM),
    situacao: "planejada",
    participantes: a.participantes.map((p) => ({ ...p, presente: false, nota: null })),
    confidencialidade: false,
    eficacia_prevista: null,
    eficacia_em: null,
    eficacia_resultado: null,
    eficacia_metodo: null,
    eficacia_observacao: null,
    acao_ids: [],
    criado_em: agora,
    atualizado_em: agora,
  });
  atualizar(a.cliente_id);
  redirect(caminho(a.cliente_id, nova.id));
}

export async function excluirAcaoEducativa(f: FormData) {
  const a = await obterDoCliente(f);
  await acoesEducativas.excluir(a.id);
  atualizar(a.cliente_id);
  redirect(caminho(a.cliente_id));
}
