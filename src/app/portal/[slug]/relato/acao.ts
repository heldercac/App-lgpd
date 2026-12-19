"use server";

import { relatarPeloPortal } from "@/lib/dados";

export type EstadoRelato = { erro?: string; enviado?: boolean } | null;

export async function enviarRelato(_e: EstadoRelato, f: FormData): Promise<EstadoRelato> {
  const campo = (n: string) => String(f.get(n) ?? "").trim();
  const titulo = campo("titulo");
  const descricao = campo("descricao");
  if (titulo.length < 5) return { erro: "Descreva em uma linha o que aconteceu." };
  if (descricao.length < 10) return { erro: "Conte com um pouco mais de detalhe o que aconteceu." };
  try {
    await relatarPeloPortal(campo("slug"), campo("nome").slice(0, 200), campo("contato").slice(0, 200), titulo.slice(0, 300), descricao.slice(0, 5000));
    return { enviado: true };
  } catch {
    return { erro: "Não foi possível enviar o relato agora. Tente novamente mais tarde." };
  }
}
