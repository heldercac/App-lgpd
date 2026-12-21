import { obterCliente } from "@/lib/dados";
import { sitesCookies } from "@/lib/dados/inventario";
import { textoPolitica } from "@/lib/cookies";
import { gerarDocx } from "@/lib/documentos/docx";
import { gerarSlug } from "@/lib/lgpd";
import { origemDe } from "@/app/cookies/origem";

export async function GET(req: Request, ctx: RouteContext<"/c/[cliente]/cookies/[id]/docx">) {
  const { cliente: clienteId, id } = await ctx.params;
  const cliente = await obterCliente(clienteId);
  const s = await sitesCookies.obter(id);
  if (!cliente || !s || s.cliente_id !== cliente.id) return new Response("Site não encontrado", { status: 404 });
  const arquivo = gerarDocx(textoPolitica(s, cliente, `${origemDe(req.headers)}/portal/${cliente.slug}`), {
    titulo: `Política de cookies – ${s.nome}`,
    rodape: `Política de cookies · ${s.dominio} · versão ${s.versao}`,
  });
  return new Response(arquivo as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="politica-de-cookies-${gerarSlug(s.dominio || s.nome).slice(0, 40)}.docx"`,
    },
  });
}
