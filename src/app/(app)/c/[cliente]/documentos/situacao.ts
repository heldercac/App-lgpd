import type { Documento } from "@/lib/tipos";

export const ROTULO_SITUACAO_DOC = { rascunho: "Rascunho", em_revisao: "Em revisão", aprovado: "Aprovado" } as const;
export const TOM_SITUACAO_DOC = { rascunho: "neutro", em_revisao: "info", aprovado: "ok" } as const;

/** Dias até a próxima revisão (negativo = vencida). null quando não há data. */
export function diasParaRevisao(d: Pick<Documento, "proxima_revisao">) {
  if (!d.proxima_revisao) return null;
  const hoje = new Date(new Date().toISOString().slice(0, 10));
  return Math.round((new Date(d.proxima_revisao).getTime() - hoje.getTime()) / 86_400_000);
}
