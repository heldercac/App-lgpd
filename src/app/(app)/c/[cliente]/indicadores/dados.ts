import "server-only";
import { listarAcoes, listarAvaliacoes } from "@/lib/dados";
import { acoesEducativas } from "@/lib/dados/inventario";
import { listarConsentimentos } from "@/lib/dados/cookies";
import { montarPainel } from "@/lib/indicadores";
import { carregarInventario } from "../inventario/dados";
import { carregarRiscos } from "../riscos/dados";

/** Painel de indicadores do cliente, calculado na hora a partir dos registros. */
export async function carregarPainel(clienteId: string) {
  const desde = new Date(Date.now() - 90 * 86_400_000).toISOString().slice(0, 10);
  const [inv, riscos, acoes, avaliacoes, educ, consentimentos] = await Promise.all([
    carregarInventario(clienteId),
    carregarRiscos(clienteId),
    listarAcoes(clienteId),
    listarAvaliacoes(clienteId),
    acoesEducativas.listar(clienteId),
    listarConsentimentos(clienteId, desde),
  ]);
  return montarPainel({ ...inv, riscos, acoes, avaliacoes, acoesEducativas: educ, consentimentos });
}
