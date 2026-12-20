import { listarProcessos, obterCliente } from "@/lib/dados";
import { fornecedores, sistemas, transferencias } from "@/lib/dados/inventario";
import { gerarDocx } from "@/lib/documentos/docx";
import { gerarSlug } from "@/lib/lgpd";
import { textoTransferencia } from "@/lib/transferencia";

export async function GET(_req: Request, ctx: RouteContext<"/c/[cliente]/transferencias/[id]/docx">) {
  const { cliente: clienteId, id } = await ctx.params;
  const cliente = await obterCliente(clienteId);
  const t = await transferencias.obter(id);
  if (!cliente || !t || t.cliente_id !== cliente.id) return new Response("Transferência não encontrada", { status: 404 });
  const [processos, fo, si] = await Promise.all([
    listarProcessos(cliente.id),
    t.fornecedor_id ? fornecedores.obter(t.fornecedor_id) : null,
    t.sistema_id ? sistemas.obter(t.sistema_id) : null,
  ]);
  const arquivo = gerarDocx(textoTransferencia(t, cliente, processos, fo, si), {
    titulo: `Transferência internacional – ${t.destinatario}`,
    rodape: `Registro de transferência internacional · ${t.destinatario} · ${cliente.razao_social}`,
  });
  return new Response(arquivo as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="transferencia-internacional-${gerarSlug(t.destinatario).slice(0, 40)}.docx"`,
    },
  });
}
