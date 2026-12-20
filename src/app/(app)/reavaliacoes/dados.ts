import "server-only";
import { listarAvaliacoes, listarProcessos } from "@/lib/dados";
import { avaliacoesLegitimo, transferencias, documentos, fornecedores, relatoriosImpacto, revisoesRiscos } from "@/lib/dados/inventario";
import { reavaliacoesDoCliente, JANELA_PADRAO } from "@/lib/reavaliacoes";
import type { Cliente } from "@/lib/tipos";

/** Reavaliações de todos os clientes ativos (clientes pausados ficam de fora). */
export async function carregarReavaliacoes(clientes: Cliente[], hoje: string, janela = JANELA_PADRAO) {
  const ativos = clientes.filter((c) => c.situacao !== "pausado");
  const listas = await Promise.all(
    ativos.map(async (c) => {
      const [f, d, a, p, rv, ri, li, ti] = await Promise.all([
        fornecedores.listar(c.id),
        documentos.listar(c.id),
        listarAvaliacoes(c.id),
        listarProcessos(c.id),
        revisoesRiscos.listar(c.id),
        relatoriosImpacto.listar(c.id),
        avaliacoesLegitimo.listar(c.id),
        transferencias.listar(c.id),
      ]);
      return reavaliacoesDoCliente({ cliente_id: c.id, fornecedores: f, documentos: d, avaliacoes: a, processos: p, revisoesRiscos: rv, relatoriosImpacto: ri, avaliacoesLegitimo: li, transferencias: ti }, hoje, janela);
    }),
  );
  return listas.flat();
}
