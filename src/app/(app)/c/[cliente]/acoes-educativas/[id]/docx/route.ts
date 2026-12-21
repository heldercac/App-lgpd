import { obterCliente } from "@/lib/dados";
import { acoesEducativas } from "@/lib/dados/inventario";
import { textoListaPresenca, textoRegistro } from "@/lib/acoes-educativas";
import { gerarDocx } from "@/lib/documentos/docx";
import { gerarSlug } from "@/lib/lgpd";
import { diaDe } from "@/lib/relatorio-mensal";

export async function GET(req: Request, ctx: RouteContext<"/c/[cliente]/acoes-educativas/[id]/docx">) {
  const { cliente: clienteId, id } = await ctx.params;
  const cliente = await obterCliente(clienteId);
  const a = await acoesEducativas.obter(id);
  if (!cliente || !a || a.cliente_id !== cliente.id) return new Response("Ação educativa não encontrada", { status: 404 });
  const presenca = new URL(req.url).searchParams.get("doc") === "presenca";
  const conteudo = presenca ? textoListaPresenca(a, cliente) : textoRegistro(a, cliente, diaDe(new Date()));
  const nome = presenca ? "Lista de presença" : "Registro de ação educativa";
  const arquivo = gerarDocx(conteudo, { titulo: `${nome} – ${a.titulo}`, rodape: `${nome} · ${a.titulo} · ${cliente.razao_social}` });
  return new Response(arquivo as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${presenca ? "lista-de-presenca" : "registro-acao-educativa"}-${gerarSlug(a.titulo).slice(0, 40)}.docx"`,
    },
  });
}
