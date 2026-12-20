import { obterCliente, listarProcessos } from "@/lib/dados";
import { relatoriosImpacto } from "@/lib/dados/inventario";
import { gerarDocx } from "@/lib/documentos/docx";
import { textoImpacto } from "@/lib/impacto";
import { gerarSlug } from "@/lib/lgpd";

export async function GET(req: Request, ctx: RouteContext<"/c/[cliente]/impacto/[id]/docx">) {
  const { cliente: clienteId, id } = await ctx.params;
  const cliente = await obterCliente(clienteId);
  const r = await relatoriosImpacto.obter(id);
  if (!cliente || !r || r.cliente_id !== cliente.id) return new Response("Relatório não encontrado", { status: 404 });
  const pedida = new URL(req.url).searchParams.get("versao");
  const antiga = pedida ? r.versoes.find((v) => String(v.versao) === pedida) : undefined;
  if (pedida && !antiga) return new Response("Versão não encontrada", { status: 404 });
  const conteudo = antiga?.conteudo ?? textoImpacto(r, cliente, await listarProcessos(cliente.id));
  const versao = antiga ? antiga.versao : r.versao;
  const arquivo = gerarDocx(conteudo, {
    titulo: `Relatório de impacto – ${r.titulo}`,
    rodape: `Relatório de impacto à proteção de dados pessoais · ${r.codigo ? `${r.codigo} · ` : ""}${versao ? `versão ${versao}` : "rascunho"} · ${cliente.razao_social}`,
  });
  return new Response(arquivo as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="relatorio-impacto-${r.codigo ? gerarSlug(r.codigo) : r.id.slice(0, 8)}${versao ? `-v${versao}` : "-rascunho"}.docx"`,
    },
  });
}
