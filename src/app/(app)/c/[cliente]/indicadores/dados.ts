import "server-only";
import { listarAcoes, listarAvaliacoes } from "@/lib/dados";
import { acoesEducativas } from "@/lib/dados/inventario";
import { montarPainel } from "@/lib/indicadores";
import { carregarInventario } from "../inventario/dados";
import { carregarRiscos } from "../riscos/dados";

/** Painel de indicadores do cliente, calculado na hora a partir dos registros. */
export async function carregarPainel(clienteId: string) {
  const [inv, riscos, acoes, avaliacoes, educ] = await Promise.all([
    carregarInventario(clienteId),
    carregarRiscos(clienteId),
    listarAcoes(clienteId),
    listarAvaliacoes(clienteId),
    acoesEducativas.listar(clienteId),
  ]);
  return montarPainel({ ...inv, riscos, acoes, avaliacoes, acoesEducativas: educ });
}
