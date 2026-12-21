import "server-only";
import { notFound, redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/dados";

/** Telas da consultoria (painel, clientes, reavaliações, equipe): o usuário do cliente vai para a própria empresa. */
export async function exigirEquipe() {
  const u = await usuarioAtual();
  if (!u) redirect("/login");
  if (u.papel === "cliente") redirect(`/c/${u.cliente_id}`);
  return u;
}

export async function exigirAdmin() {
  const u = await exigirEquipe();
  if (u.papel !== "admin") notFound();
  return u;
}

/** Ações que gravam: só administrador e analista. */
export async function exigirEdicao() {
  const u = await usuarioAtual();
  if (!u || (u.papel !== "admin" && u.papel !== "analista")) throw new Error("Seu perfil de acesso não permite alterar dados.");
  return u;
}
