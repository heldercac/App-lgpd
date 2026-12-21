import { obterCliente } from "@/lib/dados";
import { linhasParaPlanilha } from "@/lib/indicadores";
import { gerarXlsx } from "@/lib/inventario/gerar-xlsx";
import { gerarSlug } from "@/lib/lgpd";
import { carregarPainel } from "../dados";

export async function GET(_req: Request, ctx: RouteContext<"/c/[cliente]/indicadores/xlsx">) {
  const { cliente: id } = await ctx.params;
  const cliente = await obterCliente(id);
  if (!cliente) return new Response("Cliente não encontrado", { status: 404 });
  const painel = await carregarPainel(id);
  const arquivo = gerarXlsx({
    aba: "Indicadores",
    colunas: [
      { titulo: "Grupo", largura: 26 },
      { titulo: "Indicador", largura: 44 },
      { titulo: "Valor", largura: 50 },
      { titulo: "Quantidade", largura: 12 },
      { titulo: "% do total", largura: 11 },
      { titulo: "Conta", largura: 18 },
    ],
    linhas: linhasParaPlanilha(painel),
  });
  return new Response(arquivo as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="indicadores-${gerarSlug(cliente.nome_fantasia ?? cliente.razao_social)}.xlsx"`,
    },
  });
}
