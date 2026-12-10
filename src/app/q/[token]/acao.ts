"use server";

import type { EstadoQuestionario } from "@/componentes/questionario";
import { avaliacaoPorToken, responderPorToken } from "@/lib/dados";
import { calcularResultado, obterModelo } from "@/lib/questionarios/modelos";
import { limparRespostas } from "@/lib/questionarios/validar";

export async function responderPublico(_e: EstadoQuestionario, f: FormData): Promise<EstadoQuestionario> {
  const token = String(f.get("token") ?? "");
  const avaliacao = await avaliacaoPorToken(token);
  const modelo = avaliacao && obterModelo(avaliacao.modelo);
  if (!avaliacao || !modelo) return { erro: "Questionário não encontrado." };
  if (avaliacao.situacao !== "aberta") return { erro: "Este questionário já foi enviado." };

  const respostas = limparRespostas(modelo, String(f.get("respostas") ?? ""));
  const resultado = calcularResultado(modelo, respostas);
  const enviar = f.get("enviar") === "1";
  if (enviar && resultado.respondidas < resultado.total) return { erro: "Ainda há perguntas sem resposta." };

  try {
    await responderPorToken(token, respostas, resultado.geral, enviar);
  } catch {
    return { erro: "Não foi possível salvar agora. Tente novamente." };
  }
  return enviar ? { enviado: true } : { aviso: "Respostas salvas. Você pode voltar a este link depois." };
}
