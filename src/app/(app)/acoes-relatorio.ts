"use server";
// Comentários e emissão do relatório mensal do encarregado.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { obterCliente, usuarioAtual } from "@/lib/dados";
import { relatoriosMensais } from "@/lib/dados/inventario";
import { mesValido } from "@/lib/relatorio-mensal";
import type { EstadoForm } from "./acoes";
import { opcional, texto } from "./formdata";

export async function salvarRelatorio(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  const mes = texto(f, "mes");
  if (!mesValido(mes) || !(await obterCliente(cliente_id))) return { erro: "Relatório não encontrado." };
  const emitir = texto(f, "emitir") === "1";
  const usuario = emitir ? await usuarioAtual() : null;
  const existente = (await relatoriosMensais.listar(cliente_id)).find((r) => r.mes === mes);
  const campos = {
    comentarios: opcional(f, "comentarios"),
    proximos_passos: opcional(f, "proximos_passos"),
    atualizado_em: new Date().toISOString(),
    ...(emitir ? { emitido_em: new Date().toISOString(), emitido_por: usuario?.nome ?? null } : {}),
  };
  if (existente) await relatoriosMensais.atualizar(existente.id, campos);
  else await relatoriosMensais.criar({ cliente_id, mes, emitido_em: null, emitido_por: null, ...campos });
  revalidatePath(`/c/${cliente_id}/relatorio`);
  redirect(`/c/${cliente_id}/relatorio?mes=${mes}${emitir ? "" : "&salvo=1"}`);
}
