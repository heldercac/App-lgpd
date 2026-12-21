import "server-only";
import { notFound } from "next/navigation";
import { obterCliente, usuarioAtual } from "@/lib/dados";

export async function carregarCliente(params: Promise<{ cliente: string }>) {
  const { cliente: id } = await params;
  const u = await usuarioAtual();
  if (u?.papel === "cliente" && u.cliente_id !== id) notFound();
  const cliente = await obterCliente(id);
  if (!cliente) notFound();
  return { ...cliente, nome: cliente.nome_fantasia ?? cliente.razao_social };
}
