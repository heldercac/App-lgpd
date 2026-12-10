"use server";

import { registrarPeloPortal } from "@/lib/dados";

export type EstadoPortal = { erro?: string; protocolo?: string } | null;

export async function enviarPedido(_e: EstadoPortal, f: FormData): Promise<EstadoPortal> {
  const campo = (n: string) => String(f.get(n) ?? "").trim();
  const nome = campo("nome");
  const email = campo("email");
  if (nome.length < 3 || !email.includes("@")) return { erro: "Informe seu nome completo e um e-mail válido." };
  if (f.get("ciente") !== "on") return { erro: "Confirme que as informações são verdadeiras." };
  try {
    const protocolo = await registrarPeloPortal(campo("slug"), nome, email, campo("tipo"), campo("descricao"));
    return { protocolo };
  } catch {
    return { erro: "Não foi possível registrar o pedido agora. Tente novamente mais tarde." };
  }
}
