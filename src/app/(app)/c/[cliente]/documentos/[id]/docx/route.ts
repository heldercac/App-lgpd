import { obterCliente } from "@/lib/dados";
import { documentos } from "@/lib/dados/inventario";
import { gerarDocx } from "@/lib/documentos/docx";
import { gerarSlug } from "@/lib/lgpd";

export async function GET(req: Request, ctx: RouteContext<"/c/[cliente]/documentos/[id]/docx">) {
  const { cliente: clienteId, id } = await ctx.params;
  const [cliente, doc] = await Promise.all([obterCliente(clienteId), documentos.obter(id)]);
  if (!cliente || !doc || doc.cliente_id !== cliente.id) return new Response("Documento não encontrado", { status: 404 });
  const v = new URL(req.url).searchParams.get("versao");
  const antiga = v ? doc.versoes.find((x) => String(x.versao) === v) : undefined;
  const versao = antiga ? `Versão ${antiga.versao}` : doc.versao > 0 && doc.situacao === "aprovado" ? `Versão ${doc.versao}` : "Minuta";
  const arquivo = gerarDocx(antiga?.conteudo ?? doc.conteudo, {
    titulo: doc.titulo,
    rodape: [doc.codigo, versao, cliente.razao_social].filter(Boolean).join(" · "),
  });
  const nome = `${gerarSlug(doc.codigo ? `${doc.codigo} ${doc.titulo}` : doc.titulo)}${antiga ? `-v${antiga.versao}` : ""}.docx`;
  return new Response(arquivo as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${nome}"`,
    },
  });
}
