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
    extras: [
      {
        aba: "Resumo por área",
        colunas: [
          { titulo: "Área", largura: 26 },
          { titulo: "Operações", largura: 11 },
          { titulo: "Com dado sensível", largura: 12 },
          { titulo: "Risco alto", largura: 10 },
          { titulo: "Sem prazo de conservação", largura: 14 },
          { titulo: "Titulares", largura: 40 },
          { titulo: "Operações de tratamento", largura: 70 },
        ],
        linhas: painel.areas.map((a) => [a.area, a.operacoes, a.sensiveis, a.riscoAlto, a.semConservacao, a.titulares.join(", "), a.nomes.join("; ")]),
      },
    ],
  });
  return new Response(arquivo as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="indicadores-${gerarSlug(cliente.nome_fantasia ?? cliente.razao_social)}.xlsx"`,
    },
  });
}
