"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { EstadoQuestionario } from "@/componentes/questionario";
import * as dados from "@/lib/dados";
import { fornecedores } from "@/lib/dados/inventario";
import { calcularResultado, obterModelo } from "@/lib/questionarios/modelos";
import { limparRespostas } from "@/lib/questionarios/validar";

const texto = (f: FormData, c: string) => String(f.get(c) ?? "").trim();

export async function novaAvaliacao(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const modelo = obterModelo(texto(f, "modelo"));
  if (!modelo) return;
  const avaliacao = await dados.criarAvaliacao({
    cliente_id,
    modelo: modelo.id,
    titulo: texto(f, "titulo") || modelo.nome,
    respondente_nome: texto(f, "respondente_nome") || null,
    respondente_email: texto(f, "respondente_email") || null,
  });
  revalidatePath(`/c/${cliente_id}`, "layout");
  redirect(`/c/${cliente_id}/diagnosticos/${avaliacao.id}`);
}

export async function salvarQuestionario(_e: EstadoQuestionario, f: FormData): Promise<EstadoQuestionario> {
  const avaliacao = await dados.obterAvaliacao(texto(f, "id"));
  const modelo = avaliacao && obterModelo(avaliacao.modelo);
  if (!avaliacao || !modelo) return { erro: "Questionário não encontrado." };

  const respostas = limparRespostas(modelo, texto(f, "respostas"));
  const resultado = calcularResultado(modelo, respostas);
  const enviar = texto(f, "enviar") === "1";
  if (enviar && resultado.respondidas < resultado.total) return { erro: "Ainda há perguntas sem resposta." };

  await dados.salvarRespostas(avaliacao.id, respostas, resultado.geral, enviar);
  revalidatePath(`/c/${avaliacao.cliente_id}`, "layout");
  if (enviar) redirect(`/c/${avaliacao.cliente_id}/diagnosticos/${avaliacao.id}`);
  return { aviso: "Rascunho salvo." };
}

export async function reabrir(f: FormData) {
  const id = texto(f, "id");
  const cliente = texto(f, "cliente_id");
  await dados.reabrirAvaliacao(id);
  revalidatePath(`/c/${cliente}`, "layout");
  redirect(`/c/${cliente}/diagnosticos/${id}?ver=responder`);
}

export async function gerarPlano(f: FormData) {
  const avaliacao = await dados.obterAvaliacao(texto(f, "id"));
  const modelo = avaliacao && obterModelo(avaliacao.modelo);
  if (!avaliacao || !modelo || avaliacao.plano_gerado) return;

  const { lacunas } = calcularResultado(modelo, avaliacao.respostas);
  // Na avaliação de operador, a ação leva o nome dele para ficar claro no plano
  const operador = avaliacao.fornecedor_id ? await fornecedores.obter(avaliacao.fornecedor_id) : null;
  const hoje = Date.now();
  // Prazo sugerido pela prioridade: obrigação legal em 30 dias, importante em 60, boa prática em 90
  const dias = { 3: 30, 2: 60, 1: 90 } as const;
  await dados.gerarPlanoDaAvaliacao(
    avaliacao.id,
    lacunas.map((l) => ({
      cliente_id: avaliacao.cliente_id,
      titulo: operador ? `${operador.nome}: ${l.pergunta.acao}` : l.pergunta.acao,
      area: operador ? modelo.areaPlano : l.area.nome,
      prioridade: l.pergunta.peso === 3 ? "alta" : l.pergunta.peso === 2 ? "media" : "baixa",
      responsavel: null,
      prazo: new Date(hoje + dias[l.pergunta.peso] * 86_400_000).toISOString().slice(0, 10),
    })),
  );
  revalidatePath("/", "layout");
  redirect(`/c/${avaliacao.cliente_id}/plano`);
}
