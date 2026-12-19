// Matriz de risco 5 × 5 (impacto × probabilidade). Não é termo da LGPD: é método de gestão de riscos usado
// para priorizar as medidas de segurança (art. 46) e alimentar o relatório de impacto (art. 38).
// Até 6: baixo · 7 a 14: médio · 15 ou mais: alto.
import type { Risco } from "./tipos";

export const ESCALA_IMPACTO = [
  { valor: 1, rotulo: "Muito baixo", ajuda: "Sem efeito perceptível para o titular" },
  { valor: 2, rotulo: "Baixo", ajuda: "Incômodo pequeno, facilmente contornado" },
  { valor: 3, rotulo: "Médio", ajuda: "Transtorno relevante, reversível" },
  { valor: 4, rotulo: "Alto", ajuda: "Dano financeiro, moral ou discriminação" },
  { valor: 5, rotulo: "Muito alto", ajuda: "Dano grave ou irreversível, dado sensível exposto" },
];

export const ESCALA_PROBABILIDADE = [
  { valor: 1, rotulo: "Rara" },
  { valor: 2, rotulo: "Improvável" },
  { valor: 3, rotulo: "Possível" },
  { valor: 4, rotulo: "Provável" },
  { valor: 5, rotulo: "Quase certa" },
];

export function pontuacao(impacto: number | null | undefined, probabilidade: number | null | undefined) {
  if (!impacto || !probabilidade) return null;
  return impacto * probabilidade;
}

export function nivelDoRisco(pontos: number | null): Risco | null {
  if (pontos === null) return null;
  if (pontos <= 6) return "baixo";
  if (pontos <= 14) return "medio";
  return "alto";
}

export function nivel(impacto: number | null | undefined, probabilidade: number | null | undefined) {
  return nivelDoRisco(pontuacao(impacto, probabilidade));
}
