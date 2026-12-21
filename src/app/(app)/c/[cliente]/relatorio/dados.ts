import "server-only";
import { listarAcoes, listarAvaliacoes, listarIncidentes, listarSolicitacoes } from "@/lib/dados";
import { listarConsentimentos } from "@/lib/dados/cookies";
import { acoesEducativas, sitesCookies, documentos, relatoriosMensais, revisoesRiscos } from "@/lib/dados/inventario";
import { montarRelatorio } from "@/lib/relatorio-mensal";
import { carregarInventario } from "../inventario/dados";
import { carregarRiscos } from "../riscos/dados";

/** Relatório do mês e os comentários gravados para ele. */
export async function carregarRelatorio(clienteId: string, mes: string) {
  const [inv, solicitacoes, incidentes, acoes, avaliacoes, docs, riscos, registros, revisoes, educ, sitesCk, consentimentos] = await Promise.all([
    carregarInventario(clienteId),
    listarSolicitacoes(clienteId),
    listarIncidentes(clienteId),
    listarAcoes(clienteId),
    listarAvaliacoes(clienteId),
    documentos.listar(clienteId),
    carregarRiscos(clienteId),
    relatoriosMensais.listar(clienteId),
    revisoesRiscos.listar(clienteId),
    acoesEducativas.listar(clienteId),
    sitesCookies.listar(clienteId),
    listarConsentimentos(clienteId, `${mes}-01`),
  ]);
  const relatorio = montarRelatorio(
    { processos: inv.processos, fornecedores: inv.fornecedores, solicitacoes, incidentes, acoes, avaliacoes, documentos: docs, riscos, revisoesRiscos: revisoes, acoesEducativas: educ, sitesCookies: sitesCk, consentimentos },
    mes,
  );
  return { relatorio, registro: registros.find((r) => r.mes === mes) ?? null };
}
