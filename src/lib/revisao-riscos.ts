// Revisão periódica do mapa de riscos. O programa do cliente prevê gestão de riscos semestral,
// com propostas de ação em até 30 dias; a LGPD pede avaliações periódicas (art. 50, § 2º, I, h).
import { resumoRiscos, type ItemRisco } from "./riscos";
import type { RevisaoRiscos, RiscoRetratado } from "./tipos";

export const MESES_ENTRE_REVISOES = 6;
export const DIAS_PARA_PROPOSTAS = 30;

export function somarMeses(dia: string, meses: number) {
  const d = new Date(`${dia.slice(0, 10)}T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + meses);
  return d.toISOString().slice(0, 10);
}
export function somarDias(dia: string, dias: number) {
  return new Date(Date.parse(`${dia.slice(0, 10)}T12:00:00Z`) + dias * 86_400_000).toISOString().slice(0, 10);
}

/** Retrato do mapa na data da revisão. */
export function retratar(itens: ItemRisco[]): Pick<RevisaoRiscos, "resumo" | "riscos"> {
  const r = resumoRiscos(itens);
  return {
    resumo: {
      total: r.total,
      altos: r.altos,
      medios: r.medios,
      semTratamento: r.semTratamento,
      aguardando: r.aguardando,
      vencidas: r.vencidas,
      residualAcimaDeBaixo: r.residualAcimaDeBaixo,
    },
    riscos: itens
      .filter((i) => i.pontos !== null)
      .map((i) => ({
        chave: i.chave,
        titulo: i.titulo,
        origem: i.origem,
        pontos: i.pontos,
        nivel: i.nivel,
        residualPontos: i.residualPontos,
        residualNivel: i.residualNivel,
        situacao: i.situacao,
      })),
  };
}

export interface Mudanca {
  risco: RiscoRetratado;
  antes: RiscoRetratado | null;
}

/** O que mudou entre duas revisões (ou entre a última revisão e o mapa atual). */
export function comparar(antes: RiscoRetratado[], depois: RiscoRetratado[]) {
  const mapa = new Map(antes.map((r) => [r.chave, r]));
  const ficou = new Set(depois.map((r) => r.chave));
  const novos: Mudanca[] = [];
  const pioraram: Mudanca[] = [];
  const melhoraram: Mudanca[] = [];
  let iguais = 0;
  for (const r of depois) {
    const a = mapa.get(r.chave);
    if (!a) novos.push({ risco: r, antes: null });
    else {
      // compara pelo residual quando há; senão, pelo inerente
      const va = a.residualPontos ?? a.pontos ?? 0;
      const vd = r.residualPontos ?? r.pontos ?? 0;
      if (vd > va) pioraram.push({ risco: r, antes: a });
      else if (vd < va) melhoraram.push({ risco: r, antes: a });
      else iguais++;
    }
  }
  const removidos = antes.filter((r) => !ficou.has(r.chave));
  return { novos, pioraram, melhoraram, removidos, iguais };
}

/** Linhas de propostas (texto livre, uma por linha). */
export const linhasPropostas = (s: string | null) =>
  (s ?? "")
    .split("\n")
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);

/** Próxima revisão do cliente: a marcada na última revisão; sem revisão, null. */
export function ultimaRevisao(revisoes: RevisaoRiscos[]) {
  return [...revisoes].sort((a, b) => b.realizada_em.localeCompare(a.realizada_em))[0] ?? null;
}
