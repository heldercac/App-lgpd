"use server";
// Equipe e acessos: convites, perfis e desativação. Só o administrador altera.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { listarClientes } from "@/lib/dados";
import { atualizarMembro, cancelarConvite, criarConvite, listarConvites, listarMembros } from "@/lib/dados/equipe";
import { PAPEIS } from "@/lib/equipe";
import type { Papel } from "@/lib/tipos";
import { exigirAdmin } from "./acesso";
import type { EstadoForm } from "./acoes";
import { opcional, texto } from "./formdata";

const lerPapel = (s: string): Papel | null => (s in PAPEIS ? (s as Papel) : null);

export async function convidar(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const admin = await exigirAdmin();
  const email = texto(f, "email").toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: "Informe um e-mail válido." };
  const papel = lerPapel(texto(f, "papel"));
  if (!papel) return { erro: "Escolha o perfil de acesso." };
  const cliente_id = papel === "cliente" ? opcional(f, "cliente_id") : null;
  if (papel === "cliente" && !(await listarClientes()).some((c) => c.id === cliente_id)) return { erro: "Para o perfil Cliente, escolha a empresa." };
  if ((await listarMembros()).some((m) => m.email.toLowerCase() === email)) return { erro: "Esse e-mail já tem acesso." };
  if ((await listarConvites()).some((c) => c.email.toLowerCase() === email && !c.aceito_em && c.expira_em > new Date().toISOString()))
    return { erro: "Já existe um convite válido para esse e-mail. Copie o link na lista abaixo." };
  await criarConvite({ email, nome: opcional(f, "nome"), papel, cliente_id }, admin.id);
  revalidatePath("/equipe");
  redirect("/equipe?convite=criado");
}

export async function excluirConvite(f: FormData) {
  await exigirAdmin();
  await cancelarConvite(texto(f, "id"));
  revalidatePath("/equipe");
}

export async function alterarMembro(f: FormData) {
  const admin = await exigirAdmin();
  const id = texto(f, "id");
  const membros = await listarMembros();
  const m = membros.find((x) => x.id === id);
  if (!m) throw new Error("Usuário não encontrado.");
  const papel = lerPapel(texto(f, "papel")) ?? m.papel;
  const ativo = texto(f, "ativo") ? texto(f, "ativo") === "sim" : m.ativo;
  const cliente_id = papel === "cliente" ? (opcional(f, "cliente_id") ?? m.cliente_id) : null;
  if (papel === "cliente" && !cliente_id) throw new Error("Para o perfil Cliente, escolha a empresa.");
  const restam = membros.filter((x) => x.id !== id && x.papel === "admin" && x.ativo).length;
  if (m.papel === "admin" && (papel !== "admin" || !ativo) && restam === 0) throw new Error("A consultoria precisa de ao menos um administrador ativo.");
  if (id === admin.id && !ativo) throw new Error("Você não pode desativar o próprio acesso.");
  await atualizarMembro(id, { papel, ativo, cliente_id });
  revalidatePath("/", "layout");
}
