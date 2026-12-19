import { obterCliente } from "@/lib/dados";
import { gerarDocx } from "@/lib/documentos/docx";
import { mesValido, rotuloMes, textoRelatorio } from "@/lib/relatorio-mensal";
import { gerarSlug } from "@/lib/lgpd";
import { carregarRelatorio } from "../dados";

export async function GET(req: Request, ctx: RouteContext<"/c/[cliente]/relatorio/docx">) {
  const { cliente: clienteId } = await ctx.params;
  const mes = new URL(req.url).searchParams.get("mes");
  const cliente = await obterCliente(clienteId);
  if (!cliente || !mesValido(mes)) return new Response("Relatório não encontrado", { status: 404 });
  const { relatorio, registro } = await carregarRelatorio(cliente.id, mes);
  const arquivo = gerarDocx(textoRelatorio(relatorio, cliente, registro), {
    titulo: `Relatório do encarregado – ${rotuloMes(mes)}`,
    rodape: `Relatório do encarregado · ${rotuloMes(mes)} · ${cliente.razao_social}`,
  });
  return new Response(arquivo as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="relatorio-encarregado-${mes}-${gerarSlug(cliente.nome_fantasia ?? cliente.razao_social)}.docx"`,
    },
  });
}
