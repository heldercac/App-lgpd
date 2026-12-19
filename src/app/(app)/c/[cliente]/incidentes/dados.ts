import "server-only";
import { notFound } from "next/navigation";
import { obterIncidente } from "@/lib/dados";
import { carregarCliente } from "../carregar";

/** Cliente e ocorrência da rota, conferindo que a ocorrência é do cliente. */
export async function carregarOcorrencia(params: Promise<{ cliente: string; id: string }>) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const o = await obterIncidente(id);
  if (!o || o.cliente_id !== cliente.id) notFound();
  return { cliente, o: { ...o, fases: o.fases ?? {}, acao_ids: o.acao_ids ?? [] } };
}
