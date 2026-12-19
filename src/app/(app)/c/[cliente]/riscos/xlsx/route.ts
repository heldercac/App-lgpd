import { obterCliente } from "@/lib/dados";
import { gerarXlsx } from "@/lib/inventario/gerar-xlsx";
import { gerarSlug } from "@/lib/lgpd";
import { nivel } from "@/lib/risco";
import { ROTULO_ORIGEM, SITUACOES, rotuloResposta } from "@/lib/riscos";
import { carregarRiscos } from "../dados";

const NIVEL = { baixo: "Baixo", medio: "Médio", alto: "Alto" } as const;

export async function GET(_req: Request, ctx: RouteContext<"/c/[cliente]/riscos/xlsx">) {
  const { cliente: id } = await ctx.params;
  const cliente = await obterCliente(id);
  if (!cliente) return new Response("Cliente não encontrado", { status: 404 });
  const itens = await carregarRiscos(id);
  const n = (i: number | null, p: number | null) => {
    const v = nivel(i, p);
    return v ? NIVEL[v] : "";
  };
  const arquivo = gerarXlsx({
    aba: "Mapa de riscos",
    colunas: [
      { titulo: "Origem", largura: 20 }, { titulo: "Risco", largura: 34 }, { titulo: "Área", largura: 18 }, { titulo: "Descrição", largura: 40 },
      { titulo: "Impacto", largura: 9 }, { titulo: "Probabilidade", largura: 12 }, { titulo: "Pontuação", largura: 10 }, { titulo: "Nível inerente", largura: 13 },
      { titulo: "Resposta", largura: 12 }, { titulo: "Ação", largura: 40 }, { titulo: "Responsável", largura: 20 }, { titulo: "Prazo", largura: 12 },
      { titulo: "Impacto residual", largura: 10 }, { titulo: "Probabilidade residual", largura: 12 }, { titulo: "Pontuação residual", largura: 10 }, { titulo: "Nível residual", largura: 13 },
      { titulo: "Situação", largura: 22 }, { titulo: "Decisão da diretoria", largura: 30 },
    ],
    linhas: itens.map((i) => [
      ROTULO_ORIGEM[i.origem], i.titulo, i.area, i.descricao, i.impacto, i.probabilidade, i.pontos, i.nivel ? NIVEL[i.nivel] : "",
      rotuloResposta(i.resposta), i.acao, i.responsavel, i.prazo, i.residualImpacto, i.residualProbabilidade, i.residualPontos,
      n(i.residualImpacto, i.residualProbabilidade), SITUACOES[i.situacao].rotulo,
      i.tratamento?.decisao ? `${i.tratamento.decisao === "aceito" ? "Aceito" : "Recusado"} por ${i.tratamento.decidido_por} em ${i.tratamento.decidido_em}` : "",
    ]),
  });
  return new Response(arquivo as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="mapa-de-riscos-${gerarSlug(cliente.nome_fantasia ?? cliente.razao_social)}.xlsx"`,
    },
  });
}
