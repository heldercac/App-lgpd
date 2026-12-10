import { listarProcessos, obterCliente } from "@/lib/dados";
import { ROTULOS, gerarSlug, rotuloBaseLegal } from "@/lib/lgpd";

// Exporta o inventário em CSV (separador ";" e BOM para abrir direto no Excel em português).
export async function GET(_req: Request, ctx: RouteContext<"/c/[cliente]/inventario/csv">) {
  const { cliente: id } = await ctx.params;
  const cliente = await obterCliente(id);
  if (!cliente) return new Response("Cliente não encontrado", { status: 404 });
  const processos = await listarProcessos(id);

  const celula = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const linhas = [
    ["Área", "Processo", "Finalidade", "Base legal", "Titulares", "Dados pessoais", "Dados sensíveis", "Compartilhamento", "Transferência internacional", "Retenção", "Risco", "Responsável"],
    ...processos.map((p) => [
      p.area,
      p.nome,
      p.finalidade,
      rotuloBaseLegal(p.base_legal),
      p.categorias_titulares.join(", "),
      p.dados_pessoais.join(", "),
      p.dados_sensiveis ? "Sim" : "Não",
      p.compartilhamento,
      p.transferencia_internacional ? "Sim" : "Não",
      p.retencao,
      ROTULOS.risco[p.risco],
      p.responsavel,
    ]),
  ];
  const csv = "﻿" + linhas.map((l) => l.map(celula).join(";")).join("\r\n");
  const nome = `inventario-${gerarSlug(cliente.nome_fantasia ?? cliente.razao_social)}.csv`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nome}"`,
    },
  });
}
