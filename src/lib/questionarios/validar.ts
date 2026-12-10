import type { ModeloQuestionario, Respostas, ValorResposta } from "./modelos";

const VALIDOS: ValorResposta[] = ["sim", "parcial", "nao", "na"];

/** Aceita só perguntas do modelo e valores conhecidos; limita o tamanho das observações. */
export function limparRespostas(modelo: ModeloQuestionario, bruto: string): Respostas {
  let dados: unknown;
  try {
    dados = JSON.parse(bruto);
  } catch {
    return {};
  }
  if (!dados || typeof dados !== "object") return {};
  const ids = new Set(modelo.areas.flatMap((a) => a.perguntas.map((p) => p.id)));
  const limpo: Respostas = {};
  for (const [id, r] of Object.entries(dados as Record<string, { valor?: unknown; obs?: unknown }>)) {
    if (!ids.has(id) || !r || !VALIDOS.includes(r.valor as ValorResposta)) continue;
    const obs = typeof r.obs === "string" ? r.obs.trim().slice(0, 1000) : "";
    limpo[id] = obs ? { valor: r.valor as ValorResposta, obs } : { valor: r.valor as ValorResposta };
  }
  return limpo;
}
