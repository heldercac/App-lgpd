"use server";
// Registro da revisão periódica do mapa de riscos e envio das propostas ao plano de ação.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarAcao, listarAcoes, obterCliente, usuarioAtual } from "@/lib/dados";
import { revisoesRiscos } from "@/lib/dados/inventario";
import { DIAS_PARA_PROPOSTAS, MESES_ENTRE_REVISOES, linhasPropostas, retratar, somarDias, somarMeses } from "@/lib/revisao-riscos";
import { diaDe } from "@/lib/relatorio-mensal";
import type { RevisaoRiscos } from "@/lib/tipos";
import type { EstadoForm } from "./acoes";
import { carregarRiscos } from "./c/[cliente]/riscos/dados";
import { opcional, texto } from "./formdata";

const dataValida = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const caminho = (clienteId: string, id?: string) => `/c/${clienteId}/riscos/revisoes${id ? `/${id}` : ""}`;

async function enviar(r: RevisaoRiscos, enviadas: string[] = []) {
  const novas = linhasPropostas(r.propostas).filter((l) => !enviadas.includes(l));
  const prazo = somarDias(r.realizada_em, DIAS_PARA_PROPOSTAS);
  const ids: string[] = [];
  for (const titulo of novas) {
    ids.push(await criarAcao({ cliente_id: r.cliente_id, titulo, area: "Gestão de riscos", prioridade: "media", responsavel: null, prazo }));
  }
  return { ids, novas };
}

export async function registrarRevisao(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  if (!(await obterCliente(cliente_id))) return { erro: "Cliente não encontrado." };
  const realizada_em = texto(f, "realizada_em");
  if (!dataValida(realizada_em)) return { erro: "Informe a data da revisão." };
  const hoje = diaDe(new Date());
  if (realizada_em > hoje) return { erro: "A data da revisão não pode estar no futuro." };
  const proxima = texto(f, "proxima_em") || somarMeses(realizada_em, MESES_ENTRE_REVISOES);
  if (!dataValida(proxima) || proxima <= realizada_em) return { erro: "A próxima revisão deve ser depois da data desta." };
  const conclusoes = opcional(f, "conclusoes");
  if (!conclusoes) return { erro: "Registre as conclusões da revisão." };
  const apresentada = texto(f, "apresentada_diretoria_em");
  if (apresentada && !dataValida(apresentada)) return { erro: "Data de apresentação à diretoria inválida." };

  const usuario = await usuarioAtual();
  const retrato = retratar(await carregarRiscos(cliente_id));
  const nova = await revisoesRiscos.criar({
    cliente_id,
    realizada_em,
    participantes: opcional(f, "participantes"),
    contexto: opcional(f, "contexto"),
    conclusoes,
    propostas: opcional(f, "propostas"),
    acao_ids: [],
    apresentada_diretoria_em: apresentada || null,
    proxima_em: proxima,
    ...retrato,
    registrado_por: usuario?.nome ?? null,
    criado_em: new Date().toISOString(),
  });
  if (f.get("enviar_plano") === "on") {
    const { ids } = await enviar(nova);
    if (ids.length) await revisoesRiscos.atualizar(nova.id, { acao_ids: ids });
  }
  revalidatePath(`/c/${cliente_id}`, "layout");
  revalidatePath("/", "layout");
  redirect(caminho(cliente_id, nova.id));
}

/** Envia ao plano as propostas que ainda não têm ação (as já enviadas são reconhecidas pelo título). */
export async function enviarPropostas(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const r = await revisoesRiscos.obter(texto(f, "id"));
  if (!r || r.cliente_id !== cliente_id) throw new Error("Revisão não encontrada.");
  const titulos = (await listarAcoes(cliente_id)).filter((a) => r.acao_ids.includes(a.id)).map((a) => a.titulo);
  const { ids } = await enviar(r, titulos);
  if (ids.length) await revisoesRiscos.atualizar(r.id, { acao_ids: [...r.acao_ids, ...ids] });
  revalidatePath(`/c/${cliente_id}`, "layout");
  redirect(caminho(cliente_id, r.id));
}

export async function registrarApresentacao(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const r = await revisoesRiscos.obter(texto(f, "id"));
  if (!r || r.cliente_id !== cliente_id) throw new Error("Revisão não encontrada.");
  const data = texto(f, "apresentada_diretoria_em");
  if (dataValida(data)) await revisoesRiscos.atualizar(r.id, { apresentada_diretoria_em: data });
  revalidatePath(`/c/${cliente_id}`, "layout");
  redirect(caminho(cliente_id, r.id));
}

export async function excluirRevisao(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const r = await revisoesRiscos.obter(texto(f, "id"));
  if (!r || r.cliente_id !== cliente_id) throw new Error("Revisão não encontrada.");
  await revisoesRiscos.excluir(r.id);
  revalidatePath(`/c/${cliente_id}`, "layout");
  revalidatePath("/", "layout");
  redirect(caminho(cliente_id));
}
