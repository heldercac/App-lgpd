import { obterCliente } from "@/lib/dados";
import { listarConsentimentos } from "@/lib/dados/cookies";
import { sitesCookies } from "@/lib/dados/inventario";
import { ACOES_CONSENTIMENTO, CATEGORIAS_COOKIE, OPCIONAIS } from "@/lib/cookies";
import { gerarXlsx } from "@/lib/inventario/gerar-xlsx";
import { gerarSlug } from "@/lib/lgpd";

const hora = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "medium" });

/** Todos os registros de consentimento do site: a prova de que o consentimento foi obtido (art. 8º, § 2º). */
export async function GET(_req: Request, ctx: RouteContext<"/c/[cliente]/cookies/[id]/xlsx">) {
  const { cliente: clienteId, id } = await ctx.params;
  const cliente = await obterCliente(clienteId);
  const s = await sitesCookies.obter(id);
  if (!cliente || !s || s.cliente_id !== cliente.id) return new Response("Site não encontrado", { status: 404 });
  const registros = await listarConsentimentos(cliente.id, "2000-01-01", s.id);
  const arquivo = gerarXlsx({
    aba: "Consentimentos",
    colunas: [
      { titulo: "Data e hora (Brasília)", largura: 20 },
      { titulo: "Identificador do navegador", largura: 38 },
      { titulo: "Escolha", largura: 26 },
      ...OPCIONAIS.map((c) => ({ titulo: CATEGORIAS_COOKIE[c].rotulo, largura: 13 })),
      { titulo: "Versão do banner", largura: 10 },
      { titulo: "Página", largura: 26 },
      { titulo: "Navegador", largura: 18 },
    ],
    linhas: registros.map((r) => [
      hora.format(new Date(r.registrado_em)),
      r.identificador,
      ACOES_CONSENTIMENTO[r.acao].rotulo,
      ...OPCIONAIS.map((c) => (r.escolhas[c] ? "Sim" : "Não")),
      r.versao,
      r.pagina,
      r.navegador,
    ]),
    extras: [
      {
        aba: "Cookies",
        colunas: [{ titulo: "Cookie", largura: 26 }, { titulo: "Categoria", largura: 14 }, { titulo: "Fornecedor", largura: 24 }, { titulo: "Duração", largura: 12 }, { titulo: "Finalidade", largura: 50 }, { titulo: "Terceiro", largura: 9 }, { titulo: "País", largura: 16 }],
        linhas: s.cookies.map((k) => [k.nome, CATEGORIAS_COOKIE[k.categoria].rotulo, k.fornecedor, k.duracao, k.finalidade, k.terceiro ? "Sim" : "Não", k.pais]),
      },
    ],
  });
  return new Response(arquivo as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="consentimentos-cookies-${gerarSlug(s.dominio || s.nome).slice(0, 40)}.xlsx"`,
    },
  });
}
