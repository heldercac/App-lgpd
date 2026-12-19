// Leitura dos campos enviados pelos formulários.
export const texto = (f: FormData, campo: string) => String(f.get(campo) ?? "").trim();
export const opcional = (f: FormData, campo: string) => texto(f, campo) || null;
/** Checkboxes com o mesmo nome mais o campo livre "<campo>_outros" separado por vírgula. */
export const lista = (f: FormData, campo: string) =>
  [...f.getAll(campo).map(String), ...texto(f, `${campo}_outros`).split(",")].map((s) => s.trim()).filter(Boolean);
export const simNao = (f: FormData, campo: string) => (texto(f, campo) === "sim" ? true : texto(f, campo) === "nao" ? false : null);
export const nota = (f: FormData, campo: string) => {
  const n = Number(texto(f, campo));
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
};
/** Campos do bloco de análise de risco (impacto × probabilidade). */
export function lerRisco(f: FormData) {
  return {
    risco_descricao: opcional(f, "risco_descricao"),
    impacto: nota(f, "impacto"),
    probabilidade: nota(f, "probabilidade"),
    acao_controle: opcional(f, "acao_controle"),
    acao_prazo: opcional(f, "acao_prazo"),
    acao_responsavel: opcional(f, "acao_responsavel"),
  };
}
