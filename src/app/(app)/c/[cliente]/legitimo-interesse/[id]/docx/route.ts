import { obterCliente, obterProcesso } from "@/lib/dados";
import { avaliacoesLegitimo } from "@/lib/dados/inventario";
import { gerarDocx } from "@/lib/documentos/docx";
import { textoLegitimo } from "@/lib/legitimo-interesse";
import { gerarSlug } from "@/lib/lgpd";

export async function GET(req: Request, ctx: RouteContext<"/c/[cliente]/legitimo-interesse/[id]/docx">) {
  const { cliente: clienteId, id } = await ctx.params;
  const cliente = await obterCliente(clienteId);
  const a = await avaliacoesLegitimo.obter(id);
  if (!cliente || !a || a.cliente_id !== cliente.id) return new Response("Avaliação não encontrada", { status: 404 });
  const pedida = new URL(req.url).searchParams.get("versao");
  const antiga = pedida ? a.versoes.find((v) => String(v.versao) === pedida) : undefined;
  if (pedida && !antiga) return new Response("Versão não encontrada", { status: 404 });
  const conteudo = antiga?.conteudo ?? textoLegitimo(a, cliente, await obterProcesso(a.processo_id));
  const versao = antiga ? antiga.versao : a.situacao === "aprovado" ? a.versao : 0;
  const arquivo = gerarDocx(conteudo, {
    titulo: `Avaliação de legítimo interesse – ${a.titulo}`,
    rodape: `Avaliação de legítimo interesse · ${versao ? `versão ${versao}` : "rascunho"} · ${cliente.razao_social}`,
  });
  return new Response(arquivo as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="legitimo-interesse-${gerarSlug(a.titulo).slice(0, 40)}${versao ? `-v${versao}` : "-rascunho"}.docx"`,
    },
  });
}
