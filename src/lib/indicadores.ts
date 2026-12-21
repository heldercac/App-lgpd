// Painel de indicadores do cliente: contagens e percentuais calculados a partir dos registros.
// Substitui as abas de resumo da planilha do registro das operações (contagem por hipótese legal,
// por natureza do dado, por área e por pontuação de risco), sem fórmulas para manter.
import { situacaoOperador } from "./operadores";
import { PAPEIS_TERCEIRO, papelDe } from "./agentes";
import { resumirControles } from "./controles";
import { BASES_LEGAIS, BASES_LEGAIS_SENSIVEIS, FREQUENCIAS, MEIOS, PAPEIS, TRATAMENTOS, VOLUMES, rotuloBaseLegal } from "./lgpd";
import { nivel } from "./risco";
import { ROTULO_ORIGEM, type ItemRisco } from "./riscos";
import { SITUACOES_COBERTURA, coberturaPorArea } from "./acoes-educativas";
import { ACOES_CONSENTIMENTO } from "./cookies";
import type { ConsentimentoCookies, Acao, AcaoEducativa, Avaliacao, Compartilhamento, Fornecedor, Processo, Risco, Sistema } from "./tipos";

export type TomBarra = "neutro" | "perigo" | "alerta" | "ok" | "info";

export interface LinhaIndicador {
  rotulo: string;
  detalhe?: string;
  qtd: number;
  tom?: TomBarra;
  /** filtro da lista de origem (query string), quando a lista aceita */
  filtro?: Record<string, string>;
}

export interface Distribuicao {
  id: string;
  titulo: string;
  /** o que cada barra conta, para o rodapé e o Excel */
  unidade: string;
  /** base do percentual; numa contagem com mais de um valor por registro, é o total de registros */
  total: number;
  /** um registro pode cair em mais de uma linha (ex.: categorias de titulares) */
  multipla?: boolean;
  /** lista que as barras filtram, relativa a /c/<cliente>/ */
  lista?: string;
  linhas: LinhaIndicador[];
  nota?: string;
}

export interface FontesIndicadores {
  processos: Processo[];
  compartilhamentos: Compartilhamento[];
  sistemas: Sistema[];
  fornecedores: Fornecedor[];
  avaliacoes: Avaliacao[];
  riscos: ItemRisco[];
  acoes: Acao[];
  acoesEducativas?: AcaoEducativa[];
  /** escolhas dos visitantes nos últimos 90 dias */
  consentimentos?: ConsentimentoCookies[];
}

/** Linha do resumo por área (equivale à tabela dinâmica por área da planilha de inventário). */
export interface ResumoArea {
  area: string;
  operacoes: number;
  sensiveis: number;
  riscoAlto: number;
  semConservacao: number;
  titulares: string[];
  nomes: string[];
}

export interface Painel {
  areas: ResumoArea[];
  numeros: { rotulo: string; valor: number | string; tom?: "perigo" | "alerta"; href?: string }[];
  grupos: { id: string; titulo: string; descricao: string; distribuicoes: Distribuicao[] }[];
}

const ROTULO_NIVEL: Record<Risco, string> = { alto: "Alto", medio: "Médio", baixo: "Baixo" };
const TOM_NIVEL: Record<Risco, TomBarra> = { alto: "perigo", medio: "alerta", baixo: "ok" };

export const percentual = (qtd: number, total: number) => (total ? Math.round((qtd / total) * 100) : 0);

/** Conta valores em ordem decrescente; a ordem fixa (quando dada) vem antes, na sequência dada. */
function contar<T>(itens: T[], chaves: (i: T) => string[], ordem?: readonly string[]) {
  const mapa = new Map<string, number>();
  for (const i of itens) for (const k of new Set(chaves(i))) mapa.set(k, (mapa.get(k) ?? 0) + 1);
  const lista = [...mapa.entries()];
  if (ordem) {
    const pos = (k: string) => (ordem.indexOf(k) < 0 ? ordem.length : ordem.indexOf(k));
    return lista.sort((a, b) => pos(a[0]) - pos(b[0]) || b[1] - a[1] || a[0].localeCompare(b[0]));
  }
  return lista.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const texto = (v: string | null | undefined, vazio: string) => (v && v.trim() ? v.trim() : vazio);

/** Distribuição de um campo de texto das operações, com a ordem da lista de opções e filtro na lista. */
function porCampo(
  ps: Processo[],
  id: string,
  titulo: string,
  valores: (p: Processo) => string[],
  ordem: readonly string[],
  vazio: string,
  nota?: string,
): Distribuicao {
  const lista = (p: Processo) => {
    const v = valores(p).map((x) => x.trim()).filter(Boolean);
    return v.length ? v : [vazio];
  };
  const multipla = ps.some((p) => lista(p).length > 1);
  return {
    id,
    titulo,
    unidade: "operações",
    total: ps.length,
    multipla,
    lista: "inventario",
    linhas: contar(ps, lista, [...ordem, vazio]).map(([k, qtd]) => ({ rotulo: k, qtd, tom: k === vazio ? ("alerta" as const) : undefined, filtro: { [id]: k } })),
    nota: multipla ? [nota, "Uma operação pode ter mais de um valor; a soma passa do total."].filter(Boolean).join(" ") : nota,
  };
}

export const nivelDaOperacao = (p: Processo): Risco => nivel(p.impacto, p.probabilidade) ?? p.risco;

// ------------------------------------------------------------------ registro das operações

function registro(f: FontesIndicadores): Distribuicao[] {
  const ps = f.processos;
  const total = ps.length;
  const ordemBases = [...BASES_LEGAIS, ...BASES_LEGAIS_SENSIVEIS].map((b) => b.valor as string);

  const bases: Distribuicao = {
    id: "base",
    titulo: "Operações por hipótese legal",
    unidade: "operações",
    total,
    lista: "inventario",
    linhas: contar(ps, (p) => [p.base_legal || ""], [...ordemBases, ""]).map(([k, qtd]) => {
      const b = [...BASES_LEGAIS, ...BASES_LEGAIS_SENSIVEIS].find((x) => x.valor === k);
      return k
        ? { rotulo: rotuloBaseLegal(k), detalhe: b?.artigo, qtd, filtro: { base: k } }
        : { rotulo: "Não definida", qtd, tom: "perigo" as const, filtro: { base: "nenhuma" } };
    }),
    nota: "Arts. 7º e 11. Dado sensível só pode ter hipótese do art. 11.",
  };

  const natureza: Distribuicao = {
    id: "natureza",
    titulo: "Operações por natureza do dado",
    unidade: "operações",
    total,
    lista: "inventario",
    linhas: [
      { rotulo: "Dado pessoal sensível", detalhe: "Art. 5º, II", qtd: ps.filter((p) => p.dados_sensiveis).length, tom: "alerta" as const, filtro: { natureza: "sensivel" } },
      { rotulo: "Somente dado pessoal", detalhe: "Art. 5º, I", qtd: ps.filter((p) => !p.dados_sensiveis).length, filtro: { natureza: "pessoal" } },
    ].filter((l) => l.qtd > 0),
  };

  const areas: Distribuicao = {
    id: "area",
    titulo: "Operações por área",
    unidade: "operações",
    total,
    lista: "inventario",
    linhas: contar(ps, (p) => [texto(p.area, "Sem área")]).map(([k, qtd]) => ({ rotulo: k, qtd, filtro: { area: k } })),
  };

  const titulares: Distribuicao = {
    id: "titular",
    titulo: "Operações por categoria de titular",
    unidade: "operações",
    total,
    multipla: true,
    lista: "inventario",
    linhas: contar(ps, (p) => (p.categorias_titulares.length ? p.categorias_titulares : ["Não informada"])).map(([k, qtd]) => ({
      rotulo: k,
      qtd,
      tom: k === "Não informada" ? ("alerta" as const) : undefined,
      filtro: { titular: k },
    })),
    nota: "Uma operação pode tratar dados de mais de uma categoria; a soma passa do total.",
  };

  const riscoOp: Distribuicao = {
    id: "risco",
    titulo: "Operações por nível de risco",
    unidade: "operações",
    total,
    lista: "inventario",
    linhas: (["alto", "medio", "baixo"] as Risco[])
      .map((n) => ({ rotulo: ROTULO_NIVEL[n], qtd: ps.filter((p) => nivelDaOperacao(p) === n).length, tom: TOM_NIVEL[n], filtro: { risco: n } }))
      .filter((l) => l.qtd > 0),
    nota: "Pela análise 5 × 5 da operação; sem análise, pelo nível informado no cadastro.",
  };

  const volume: Distribuicao = {
    id: "volume",
    titulo: "Operações por volume de titulares",
    unidade: "operações",
    total,
    lista: "inventario",
    linhas: contar(ps, (p) => [texto(p.volume, "Não informado")], [...VOLUMES, "Não informado"]).map(([k, qtd]) => ({
      rotulo: k,
      qtd,
      tom: k === "Não informado" ? ("alerta" as const) : undefined,
      filtro: { volume: k },
    })),
  };

  const conservacao: Distribuicao = {
    id: "conservacao",
    titulo: "Prazo de conservação",
    unidade: "operações",
    total,
    lista: "inventario",
    linhas: [
      { rotulo: "Definido", qtd: ps.filter((p) => p.retencao && !/não definido/i.test(p.retencao)).length, tom: "ok" as const, filtro: { conservacao: "definido" } },
      { rotulo: "Não definido", qtd: ps.filter((p) => !p.retencao || /não definido/i.test(p.retencao)).length, tom: "alerta" as const, filtro: { conservacao: "pendente" } },
    ].filter((l) => l.qtd > 0),
    nota: "Arts. 15 e 16.",
  };

  const tratamentos = porCampo(ps, "tratamento", "Operações por tipo de tratamento", (p) => p.tratamentos ?? [], TRATAMENTOS, "Não informado", "Art. 5º, X.");
  const frequencia = porCampo(ps, "frequencia", "Operações por frequência do tratamento", (p) => [p.frequencia ?? ""], FREQUENCIAS, "Não informada");
  const meio = porCampo(ps, "meio", "Operações por meio (eletrônico ou papel)", (p) => [p.meio ?? ""], MEIOS, "Não informado");
  const papel = porCampo(ps, "papel", "Papel do cliente na operação", (p) => [p.papel ?? ""], PAPEIS, "Não informado", "Agente de tratamento: controlador ou operador (art. 5º, VI, VII e IX).");

  const nomeSistema = new Map(f.sistemas.map((x) => [x.id, x.nome]));
  const sistemasOp: Distribuicao = {
    id: "sistema",
    titulo: "Operações por sistema",
    unidade: "operações",
    total,
    multipla: true,
    lista: "inventario",
    linhas: contar(ps, (p) => {
      const ids = (p.sistema_ids ?? []).filter((id) => nomeSistema.has(id));
      return ids.length ? ids : ["nenhum"];
    }).map(([k, qtd]) =>
      k === "nenhum"
        ? { rotulo: "Sem sistema vinculado", qtd, tom: "alerta" as const, filtro: { sistema: "nenhum" } }
        : { rotulo: nomeSistema.get(k)!, qtd, filtro: { sistema: k } },
    ),
    nota: "Uma operação pode usar mais de um sistema; a soma passa do total.",
  };

  return [bases, natureza, areas, titulares, tratamentos, papel, frequencia, meio, sistemasOp, riscoOp, volume, conservacao];
}

// ------------------------------------------------------------------ segurança e riscos

function seguranca(f: FontesIndicadores): Distribuicao[] {
  const rs = f.riscos;
  const porNivel = (campo: "nivel" | "residualNivel", titulo: string, nota: string): Distribuicao => ({
    id: campo === "nivel" ? "risco-inerente" : "risco-residual",
    titulo,
    unidade: "riscos",
    total: rs.length,
    lista: "riscos",
    linhas: [
      ...(["alto", "medio", "baixo"] as Risco[]).map((n) => ({ rotulo: ROTULO_NIVEL[n], qtd: rs.filter((r) => r[campo] === n).length, tom: TOM_NIVEL[n] })),
      { rotulo: "Sem avaliação", qtd: rs.filter((r) => !r[campo]).length, tom: "neutro" as const },
    ].filter((l) => l.qtd > 0),
    nota,
  });

  const pontuacao: Distribuicao = {
    id: "pontuacao",
    titulo: "Riscos por pontuação (impacto × probabilidade)",
    unidade: "riscos",
    total: rs.filter((r) => r.pontos !== null).length,
    lista: "riscos",
    linhas: [...new Set(rs.map((r) => r.pontos).filter((p): p is number => p !== null))]
      .sort((a, b) => b - a)
      .map((p) => {
        const n = p >= 15 ? "alto" : p >= 7 ? "medio" : "baixo";
        return { rotulo: `${p} pontos`, qtd: rs.filter((r) => r.pontos === p).length, tom: TOM_NIVEL[n as Risco] };
      }),
    nota: "Até 6 pontos é baixo, de 7 a 14 é médio, 15 ou mais é alto.",
  };

  const origem: Distribuicao = {
    id: "origem",
    titulo: "Riscos por origem",
    unidade: "riscos",
    total: rs.length,
    lista: "riscos",
    linhas: contar(rs, (r) => [r.origem]).map(([k, qtd]) => ({ rotulo: ROTULO_ORIGEM[k as ItemRisco["origem"]], qtd, filtro: { origem: k } })),
  };

  const cs = f.compartilhamentos;
  const metodos: Distribuicao = {
    id: "metodo",
    titulo: "Uso compartilhado por forma de envio",
    unidade: "fluxos",
    total: cs.length,
    lista: "inventario/compartilhamentos",
    linhas: contar(cs, (c) => [texto(c.metodo, "Não informada")]).map(([k, qtd]) => ({
      rotulo: k,
      qtd,
      tom: /sem segurança|e-mail comum|mensageiro/i.test(k) ? ("perigo" as const) : k === "Não informada" ? ("alerta" as const) : undefined,
    })),
    nota: "Formas sem proteção (e-mail comum, mensageiro, arquivo sem segurança) aparecem em vermelho.",
  };

  const pontosComp = cs.map((c) => (c.impacto && c.probabilidade ? c.impacto * c.probabilidade : null));
  const avaliados = pontosComp.filter((x): x is number => x !== null);
  const pontuacaoComp: Distribuicao = {
    id: "pontuacao-compartilhado",
    titulo: "Uso compartilhado por pontuação de risco",
    unidade: "fluxos",
    total: cs.length,
    lista: "inventario/compartilhamentos",
    linhas: [
      ...[...new Set(avaliados)]
        .sort((a, b) => b - a)
        .map((pt) => ({
          rotulo: `${pt} pontos`,
          detalhe: ROTULO_NIVEL[(pt >= 15 ? "alto" : pt >= 7 ? "medio" : "baixo") as Risco],
          qtd: avaliados.filter((x) => x === pt).length,
          tom: TOM_NIVEL[(pt >= 15 ? "alto" : pt >= 7 ? "medio" : "baixo") as Risco],
        })),
      { rotulo: "Sem avaliação", qtd: pontosComp.filter((x) => x === null).length, tom: "neutro" as const },
    ].filter((l) => l.qtd > 0),
    nota: "Impacto × probabilidade de cada fluxo de uso compartilhado.",
  };

  const freqComp: Distribuicao = {
    id: "frequencia-compartilhado",
    titulo: "Uso compartilhado por frequência",
    unidade: "fluxos",
    total: cs.length,
    lista: "inventario/compartilhamentos",
    linhas: contar(cs, (c) => [texto(c.frequencia, "Não informada")], [...FREQUENCIAS, "Não informada"]).map(([k, qtd]) => ({
      rotulo: k,
      qtd,
      tom: k === "Não informada" ? ("alerta" as const) : undefined,
    })),
  };

  const resumos = f.sistemas.map((s) => ({ s, r: resumirControles(s.controles) }));
  const soma = resumos.reduce(
    (a, { r }) => ({ atende: a.atende + r.atende, parcial: a.parcial + r.parcial, nao: a.nao + r.nao, na: a.na + r.na, aClassificar: a.aClassificar + r.aClassificar }),
    { atende: 0, parcial: 0, nao: 0, na: 0, aClassificar: 0 },
  );
  const controles: Distribuicao = {
    id: "controles",
    titulo: "Medidas de segurança dos sistemas",
    unidade: "controles avaliados",
    total: soma.atende + soma.parcial + soma.nao + soma.na + soma.aClassificar,
    lista: "inventario/sistemas",
    linhas: [
      { rotulo: "Atende", qtd: soma.atende, tom: "ok" as const },
      { rotulo: "Atende em parte", qtd: soma.parcial, tom: "alerta" as const },
      { rotulo: "Não atende", qtd: soma.nao, tom: "perigo" as const },
      { rotulo: "Não se aplica", qtd: soma.na, tom: "neutro" as const },
      { rotulo: "A classificar", qtd: soma.aClassificar, tom: "info" as const },
    ].filter((l) => l.qtd > 0),
    nota: "Soma dos controles ISO/IEC 27001 avaliados em todos os sistemas (art. 46).",
  };

  const faixa = (i: number | null) => (i === null ? "Sem avaliação" : i >= 80 ? "80% ou mais" : i >= 50 ? "De 50% a 79%" : "Abaixo de 50%");
  const ORDEM_FAIXA = ["Abaixo de 50%", "De 50% a 79%", "80% ou mais", "Sem avaliação"];
  const TOM_FAIXA: Record<string, TomBarra> = { "Abaixo de 50%": "perigo", "De 50% a 79%": "alerta", "80% ou mais": "ok", "Sem avaliação": "neutro" };
  const sistemas: Distribuicao = {
    id: "sistemas",
    titulo: "Sistemas por índice de atendimento",
    unidade: "sistemas",
    total: f.sistemas.length,
    lista: "inventario/sistemas",
    linhas: contar(resumos, ({ r }) => [faixa(r.indice)], ORDEM_FAIXA).map(([k, qtd]) => ({ rotulo: k, qtd, tom: TOM_FAIXA[k] })),
    nota: "Índice = controles atendidos, com os atendidos em parte valendo metade, sobre os que se aplicam.",
  };

  const hospedagem: Distribuicao = {
    id: "hospedagem",
    titulo: "Sistemas por hospedagem",
    unidade: "sistemas",
    total: f.sistemas.length,
    lista: "inventario/sistemas",
    linhas: contar(f.sistemas, (s) => [texto(s.hospedagem, "Não informada")]).map(([k, qtd]) => ({ rotulo: k, qtd })),
  };

  return [
    porNivel("nivel", "Riscos por nível inerente", "Antes do tratamento, em todas as origens do mapa de riscos."),
    porNivel("residualNivel", "Riscos por nível residual", "Depois do tratamento decidido."),
    pontuacao,
    origem,
    pontuacaoComp,
    metodos,
    freqComp,
    controles,
    sistemas,
    hospedagem,
  ];
}

// ------------------------------------------------------------------ terceiros e plano de ação

function gestao(f: FontesIndicadores, hoje: string): Distribuicao[] {
  const fs = f.fornecedores;
  const papeis: Distribuicao = {
    id: "papel",
    titulo: "Terceiros por papel",
    unidade: "terceiros",
    total: fs.length,
    lista: "inventario/fornecedores",
    linhas: contar(fs, (x) => [papelDe(x)], ["operador", "controlador", "controlador_conjunto"]).map(([k, qtd]) => ({
      rotulo: PAPEIS_TERCEIRO[k as keyof typeof PAPEIS_TERCEIRO].rotulo,
      detalhe: maiuscula(PAPEIS_TERCEIRO[k as keyof typeof PAPEIS_TERCEIRO].artigo),
      qtd,
    })),
  };

  const sits = fs.map((x) => ({ x, s: situacaoOperador(x, f.avaliacoes) }));
  const ROT_INSTR = { assinado: "Assinado", enviado: "Enviado, sem assinatura", pendente: "Não enviado" } as const;
  const TOM_INSTR = { assinado: "ok", enviado: "alerta", pendente: "perigo" } as const;
  const instrumento: Distribuicao = {
    id: "instrumento",
    titulo: "Instrumento contratual de proteção de dados",
    unidade: "terceiros",
    total: fs.length,
    lista: "inventario/fornecedores",
    linhas: (["assinado", "enviado", "pendente"] as const)
      .map((k) => ({ rotulo: ROT_INSTR[k], qtd: sits.filter(({ s }) => s.aditivo === k).length, tom: TOM_INSTR[k] as TomBarra }))
      .filter((l) => l.qtd > 0),
    nota: "Aditivo (operador), cláusula de uso compartilhado (controlador) ou acordo de controladoria conjunta.",
  };

  const verif = (s: (typeof sits)[number]["s"]) =>
    !s.ultima ? "Nunca verificado" : s.proxima < hoje ? "Verificação vencida" : s.ultima.tom === "perigo" ? "Reprovado" : s.ultima.tom === "alerta" ? "Aprovado com ressalvas" : "Em dia";
  const ORDEM_VERIF = ["Em dia", "Aprovado com ressalvas", "Reprovado", "Verificação vencida", "Nunca verificado"];
  const TOM_VERIF: Record<string, TomBarra> = { "Em dia": "ok", "Aprovado com ressalvas": "alerta", Reprovado: "perigo", "Verificação vencida": "perigo", "Nunca verificado": "alerta" };
  const verificacao: Distribuicao = {
    id: "verificacao",
    titulo: "Verificação dos terceiros",
    unidade: "terceiros",
    total: fs.length,
    lista: "inventario/fornecedores",
    linhas: contar(sits, ({ s }) => [verif(s)], ORDEM_VERIF).map(([k, qtd]) => ({ rotulo: k, qtd, tom: TOM_VERIF[k] })),
  };

  const criticidade: Distribuicao = {
    id: "criticidade",
    titulo: "Terceiros por criticidade",
    unidade: "terceiros",
    total: fs.length,
    lista: "inventario/fornecedores",
    linhas: contar(fs, (x) => [texto(x.criticidade, "Não informada")], ["Alta", "Média", "Baixa", "Não informada"]).map(([k, qtd]) => ({
      rotulo: k,
      qtd,
      tom: k === "Alta" ? ("perigo" as const) : k === "Média" ? ("alerta" as const) : undefined,
    })),
  };

  const as = f.acoes;
  const vencida = (a: Acao) => a.situacao !== "concluida" && !!a.prazo && a.prazo < hoje;
  const plano: Distribuicao = {
    id: "plano",
    titulo: "Plano de ação por situação",
    unidade: "ações",
    total: as.length,
    lista: "plano",
    linhas: [
      { rotulo: "Concluídas", qtd: as.filter((a) => a.situacao === "concluida").length, tom: "ok" as const },
      { rotulo: "Em andamento", qtd: as.filter((a) => a.situacao === "em_andamento" && !vencida(a)).length, tom: "info" as const },
      { rotulo: "A fazer", qtd: as.filter((a) => a.situacao === "a_fazer" && !vencida(a)).length, tom: "neutro" as const },
      { rotulo: "Com prazo vencido", qtd: as.filter(vencida).length, tom: "perigo" as const },
    ].filter((l) => l.qtd > 0),
  };

  const lista: Distribuicao[] = [papeis, instrumento, verificacao, criticidade, plano];
  if (f.acoesEducativas) {
    const cob = coberturaPorArea(f.processos, f.acoesEducativas, hoje);
    lista.push({
      id: "educacao",
      titulo: "Áreas por situação das ações educativas",
      unidade: "áreas",
      total: cob.length,
      lista: "acoes-educativas",
      linhas: (Object.keys(SITUACOES_COBERTURA) as (keyof typeof SITUACOES_COBERTURA)[])
        .map((k) => ({ rotulo: SITUACOES_COBERTURA[k].rotulo, qtd: cob.filter((c) => c.situacao === k).length, tom: SITUACOES_COBERTURA[k].tom as TomBarra }))
        .filter((l) => l.qtd > 0),
      nota: "Cada área do registro recebe ao menos uma ação educativa a cada 12 meses (arts. 41, § 2º, III, e 50).",
    });
  }
  if (f.consentimentos?.length) {
    const cs = f.consentimentos;
    lista.push({
      id: "cookies",
      titulo: "Escolhas sobre cookies (90 dias)",
      unidade: "escolhas",
      total: cs.length,
      lista: "cookies",
      linhas: (Object.keys(ACOES_CONSENTIMENTO) as (keyof typeof ACOES_CONSENTIMENTO)[])
        .map((k) => ({ rotulo: ACOES_CONSENTIMENTO[k].rotulo, qtd: cs.filter((c) => c.acao === k).length, tom: ACOES_CONSENTIMENTO[k].tom as TomBarra }))
        .filter((l) => l.qtd > 0),
      nota: "Escolhas registradas pelo banner nos sites do cliente (arts. 7º, I, e 8º).",
    });
  }
  return lista;
}

export function montarPainel(f: FontesIndicadores, hoje = new Date().toISOString().slice(0, 10)): Painel {
  const ps = f.processos;
  const sensiveis = ps.filter((p) => p.dados_sensiveis).length;
  const altos = f.riscos.filter((r) => r.nivel === "alto").length;
  const concluidas = f.acoes.filter((a) => a.situacao === "concluida").length;
  const indices = f.sistemas.map((s) => resumirControles(s.controles).indice).filter((i): i is number => i !== null);
  const areas = contar(ps, (p) => [texto(p.area, "Sem área")]).map(([area]) => {
    const da = ps.filter((p) => texto(p.area, "Sem área") === area);
    return {
      area,
      operacoes: da.length,
      sensiveis: da.filter((p) => p.dados_sensiveis).length,
      riscoAlto: da.filter((p) => nivelDaOperacao(p) === "alto").length,
      semConservacao: da.filter((p) => !p.retencao || /não definido/i.test(p.retencao)).length,
      titulares: [...new Set(da.flatMap((p) => p.categorias_titulares))],
      nomes: da.map((p) => p.nome),
    };
  });
  return {
    areas,
    numeros: [
      { rotulo: "Operações de tratamento", valor: ps.length, href: "inventario" },
      { rotulo: "Com dado sensível", valor: `${percentual(sensiveis, ps.length)}%` },
      { rotulo: "Riscos inerentes altos", valor: altos, tom: altos ? "perigo" : undefined, href: "riscos" },
      { rotulo: "Atendimento médio dos controles", valor: indices.length ? `${Math.round(indices.reduce((a, b) => a + b, 0) / indices.length)}%` : "—" },
      { rotulo: "Plano de ação concluído", valor: f.acoes.length ? `${percentual(concluidas, f.acoes.length)}%` : "—", href: "plano" },
    ],
    grupos: [
      { id: "registro", titulo: "Registro das operações", descricao: "Como os dados pessoais são tratados (art. 37).", distribuicoes: registro(f) },
      { id: "seguranca", titulo: "Segurança e riscos", descricao: "Riscos à privacidade e medidas de segurança (arts. 46 e 50).", distribuicoes: seguranca(f) },
      { id: "gestao", titulo: "Terceiros, plano, ações educativas e cookies", descricao: "Operadores, controladores, andamento do plano, orientação das equipes e consentimento nos sites (arts. 8º, 39, 41 e 50).", distribuicoes: gestao(f, hoje) },
    ],
  };
}

/** Linhas do Excel: uma por barra, com grupo, indicador, valor, quantidade e percentual. */
export function linhasParaPlanilha(p: Painel) {
  return p.grupos.flatMap((g) =>
    g.distribuicoes.flatMap((d) =>
      d.linhas.map((l) => [g.titulo, d.titulo, l.detalhe ? `${l.rotulo} (${l.detalhe})` : l.rotulo, l.qtd, d.total ? percentual(l.qtd, d.total) : null, d.unidade]),
    ),
  );
}
