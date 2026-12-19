// Regras da gestão de operadores: situação da verificação, prazo de reavaliação e aditivo.
//
// Periodicidade: a LGPD não fixa prazo. Adotamos a regra do sistema de gestão da consultoria:
// operadores de criticidade alta ou com risco alto são reavaliados a cada 12 meses; os demais, a cada 36.
import { calcularResultado, obterModelo, resultadoOperador } from "./questionarios/modelos";
import { nivel } from "./risco";
import type { Avaliacao, Fornecedor } from "./tipos";

const normalizar = (s: string | null) => (s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function mesesEntreVerificacoes(f: Fornecedor) {
  return normalizar(f.criticidade) === "alta" || nivel(f.impacto, f.probabilidade) === "alto" ? 12 : 36;
}

function somarMeses(data: string, meses: number) {
  const d = new Date(`${data.slice(0, 10)}T12:00:00`);
  d.setMonth(d.getMonth() + meses);
  return d.toISOString().slice(0, 10);
}

export interface Verificacao {
  data: string;
  resultado: string;
  tom: "ok" | "alerta" | "perigo" | "neutro";
  origem: "questionario" | "registro";
  avaliacaoId?: string;
  nota?: number | null;
}

export interface SituacaoOperador {
  ultima: Verificacao | null;
  /** Data em que a próxima verificação deve acontecer (hoje, se nunca foi verificado) */
  proxima: string;
  meses: number;
  /** Avaliação enviada e ainda não respondida */
  emAndamento: Avaliacao | null;
  aditivo: "assinado" | "enviado" | "pendente";
}

const tomDoResultado = (r: string | null): Verificacao["tom"] => {
  const t = normalizar(r);
  if (t.startsWith("reprov")) return "perigo";
  if (t.includes("ressalva")) return "alerta";
  if (t.startsWith("aprov")) return "ok";
  return "neutro";
};

/** Verificações do operador, da mais recente para a mais antiga: questionários respondidos e o registro manual. */
export function verificacoesDoOperador(f: Fornecedor, avaliacoes: Avaliacao[]): Verificacao[] {
  const doOperador = avaliacoes.filter((a) => a.fornecedor_id === f.id);
  const modelo = obterModelo("avaliacao-operador")!;
  const porQuestionario: Verificacao[] = doOperador
    .filter((a) => a.situacao === "respondida" && a.respondida_em)
    .map((a) => {
      const nota = calcularResultado(modelo, a.respostas).geral;
      const r = resultadoOperador(nota);
      return { data: a.respondida_em!.slice(0, 10), resultado: r?.rotulo ?? "Sem nota", tom: r?.tom ?? "neutro", origem: "questionario", avaliacaoId: a.id, nota };
    });
  const manual: Verificacao[] = f.qualificacao_data
    ? [{ data: f.qualificacao_data, resultado: f.qualificacao_resultado ?? "Registrada", tom: tomDoResultado(f.qualificacao_resultado), origem: "registro" }]
    : [];
  return [...porQuestionario, ...manual].sort((a, b) => b.data.localeCompare(a.data));
}

/** Diz quando verificar de novo e como está o aditivo. */
export function situacaoOperador(f: Fornecedor, avaliacoes: Avaliacao[]): SituacaoOperador {
  const doOperador = avaliacoes.filter((a) => a.fornecedor_id === f.id);
  const ultima = verificacoesDoOperador(f, avaliacoes)[0] ?? null;
  const meses = mesesEntreVerificacoes(f);
  const hoje = new Date().toISOString().slice(0, 10);
  // Reprovado: reavaliar em 90 dias, depois das correções
  const proxima = !ultima ? hoje : ultima.tom === "perigo" ? somarMeses(ultima.data, 3) : somarMeses(ultima.data, meses);

  return {
    ultima,
    proxima,
    meses,
    emAndamento: doOperador.find((a) => a.situacao === "aberta") ?? null,
    aditivo: f.aditivo_assinado_em ? "assinado" : f.aditivo_enviado_em ? "enviado" : "pendente",
  };
}
