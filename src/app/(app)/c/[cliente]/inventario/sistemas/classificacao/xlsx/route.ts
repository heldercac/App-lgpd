import { obterCliente } from "@/lib/dados";
import { sistemas } from "@/lib/dados/inventario";
import { CONTROLES, ROTULO_SITUACAO } from "@/lib/controles";
import { gerarXlsx } from "@/lib/inventario/gerar-xlsx";
import { gerarSlug } from "@/lib/lgpd";

// Planilha para revisar a classificação das medidas de segurança fora do sistema e importar de volta.
// Padrão: só os controles com descrição e sem classificação. Com ?todos=1, todos os já avaliados.
export async function GET(req: Request, ctx: RouteContext<"/c/[cliente]/inventario/sistemas/classificacao/xlsx">) {
  const { cliente: id } = await ctx.params;
  const cliente = await obterCliente(id);
  if (!cliente) return new Response("Cliente não encontrado", { status: 404 });
  const todos = new URL(req.url).searchParams.get("todos") === "1";
  const ordem = new Map(CONTROLES.map((c, i) => [c.codigo, i]));
  const titulo = new Map(CONTROLES.map((c) => [c.codigo, c.titulo]));

  const linhas = (await sistemas.listar(id)).flatMap((s) =>
    Object.entries(s.controles ?? {})
      .filter(([, v]) => (todos ? v.situacao || v.descricao : !v.situacao && v.descricao))
      .sort(([a], [b]) => (ordem.get(a) ?? 999) - (ordem.get(b) ?? 999))
      .map(([codigo, v]) => [s.nome, codigo, titulo.get(codigo) ?? "", v.descricao ?? "", v.situacao ? ROTULO_SITUACAO[v.situacao] : "A classificar", ""]),
  );

  const arquivo = gerarXlsx({
    aba: "Classificação",
    colunas: [
      { titulo: "Sistema", largura: 26 },
      { titulo: "Controle", largura: 10 },
      { titulo: "Título", largura: 34 },
      { titulo: "Descrição", largura: 60 },
      { titulo: "Situação atual", largura: 16 },
      { titulo: "Sua decisão", largura: 16 },
    ],
    linhas,
    lista: { coluna: 5, valores: Object.values(ROTULO_SITUACAO) },
  });
  const nome = `medidas-de-seguranca-${todos ? "todas" : "a-classificar"}-${gerarSlug(cliente.nome_fantasia ?? cliente.razao_social)}.xlsx`;
  return new Response(arquivo as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${nome}"`,
    },
  });
}
