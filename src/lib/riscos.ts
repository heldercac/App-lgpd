// Gestão de riscos à privacidade (art. 50, § 2º, I, d, da LGPD): junta num só mapa os riscos analisados
// no registro das operações (operações de tratamento, uso compartilhado, sistemas e operadores) e os
// riscos avulsos, com resposta, risco residual e decisão da diretoria.
//
// Regra do processo: risco residual acima de baixo só pode ser aceito pela diretoria.
import { nivel, pontuacao } from "./risco";
import type { Acao, Compartilhamento, Fornecedor, OrigemRisco, Processo, RespostaRisco, Risco, Sistema, TratamentoRisco } from "./tipos";

export const ROTULO_ORIGEM: Record<OrigemRisco, string> = {
  processo: "Operação de tratamento",
  compartilhamento: "Uso compartilhado",
  sistema: "Sistema",
  fornecedor: "Operador",
  avulso: "Outro risco",
};

export const RESPOSTAS: { valor: RespostaRisco; rotulo: string; ajuda: string }[] = [
  { valor: "mitigar", rotulo: "Mitigar", ajuda: "Adotar medidas que reduzam o impacto ou a probabilidade." },
  { valor: "transferir", rotulo: "Transferir", ajuda: "Compartilhar o risco com terceiro (contrato, seguro, operador)." },
  { valor: "evitar", rotulo: "Evitar", ajuda: "Deixar de realizar a atividade que gera o risco." },
  { valor: "aceitar", rotulo: "Aceitar", ajuda: "Manter o risco como está. Acima de baixo, depende da diretoria." },
];
export const rotuloResposta = (r: RespostaRisco | null | undefined) => RESPOSTAS.find((x) => x.valor === r)?.rotulo ?? null;

export type SituacaoRisco =
  | "sem_analise"
  | "aceitavel"
  | "sem_tratamento"
  | "em_tratamento"
  | "aguardando_diretoria"
  | "aceito"
  | "rejeitado"
  | "controlado";

export const SITUACOES: Record<SituacaoRisco, { rotulo: string; tom: "neutro" | "perigo" | "alerta" | "ok" | "info"; ajuda: string }> = {
  sem_tratamento: { rotulo: "Sem tratamento", tom: "perigo", ajuda: "Risco médio ou alto sem ação nem resposta definida." },
  rejeitado: { rotulo: "Recusado pela diretoria", tom: "perigo", ajuda: "A diretoria não aceitou o risco residual: são precisas novas ações." },
  aguardando_diretoria: { rotulo: "Aguardando diretoria", tom: "alerta", ajuda: "Risco residual acima de baixo: só a diretoria pode aceitar." },
  em_tratamento: { rotulo: "Em tratamento", tom: "info", ajuda: "Há ação definida; falta avaliar o risco residual." },
  aceito: { rotulo: "Aceito pela diretoria", tom: "ok", ajuda: "Risco residual acima de baixo aceito formalmente." },
  controlado: { rotulo: "Controlado", tom: "ok", ajuda: "Risco residual baixo." },
  aceitavel: { rotulo: "Aceitável", tom: "neutro", ajuda: "Risco inerente baixo: não exige tratamento." },
  sem_analise: { rotulo: "Sem análise", tom: "neutro", ajuda: "Impacto e probabilidade ainda não avaliados." },
};

export interface ItemRisco {
  /** "<origem>-<id>"; para avulsos, o id do tratamento */
  chave: string;
  origem: OrigemRisco;
  origemId: string;
  titulo: string;
  area: string | null;
  descricao: string | null;
  impacto: number | null;
  probabilidade: number | null;
  pontos: number | null;
  nivel: Risco | null;
  acao: string | null;
  responsavel: string | null;
  prazo: string | null;
  resposta: RespostaRisco | null;
  residualImpacto: number | null;
  residualProbabilidade: number | null;
  residualPontos: number | null;
  residualNivel: Risco | null;
  /** o residual foi estimado (resposta "aceitar" sem residual informado = inerente) */
  residualEstimado: boolean;
  situacao: SituacaoRisco;
  acaoVencida: boolean;
  /** ação do plano de ação ligada ao risco */
  planoAcao: Acao | null;
  tratamento: TratamentoRisco | null;
  /** tela de origem, relativa a /c/<cliente>/ */
  hrefOrigem: string | null;
}

export const chaveRisco = (origem: OrigemRisco, id: string) => `${origem}-${id}`;
export function lerChave(chave: string): { origem: OrigemRisco; id: string } | null {
  const i = chave.indexOf("-");
  const origem = chave.slice(0, i) as OrigemRisco;
  if (i < 0 || !(origem in ROTULO_ORIGEM)) return null;
  return { origem, id: chave.slice(i + 1) };
}

export function situacaoDoRisco(i: Pick<ItemRisco, "nivel" | "residualNivel" | "resposta" | "acao"> & { decisao: TratamentoRisco["decisao"] }): SituacaoRisco {
  if (!i.nivel) return "sem_analise";
  if (i.residualNivel) {
    if (i.residualNivel === "baixo") return "controlado";
    if (i.decisao === "aceito") return "aceito";
    if (i.decisao === "rejeitado") return "rejeitado";
    return "aguardando_diretoria";
  }
  if (i.nivel === "baixo") return "aceitavel";
  if (i.acao || (i.resposta && i.resposta !== "aceitar")) return "em_tratamento";
  return "sem_tratamento";
}

interface Fontes {
  processos: Processo[];
  compartilhamentos: Compartilhamento[];
  sistemas: Sistema[];
  fornecedores: Fornecedor[];
  tratamentos: TratamentoRisco[];
  acoes: Acao[];
}

/** Monta o mapa de riscos do cliente. Itens sem nenhuma análise de risco ficam de fora. */
export function consolidarRiscos(f: Fontes, hoje = new Date().toISOString().slice(0, 10)): ItemRisco[] {
  const porOrigem = new Map(f.tratamentos.filter((t) => t.origem_id).map((t) => [`${t.origem}-${t.origem_id}`, t]));
  const itens: ItemRisco[] = [];

  const montar = (
    origem: OrigemRisco,
    id: string,
    titulo: string,
    area: string | null,
    base: { risco_descricao?: string | null; impacto?: number | null; probabilidade?: number | null; acao_controle?: string | null; acao_responsavel?: string | null; acao_prazo?: string | null },
    hrefOrigem: string | null,
    nivelManual?: Risco | null,
    tratamento?: TratamentoRisco,
  ) => {
    const t = tratamento ?? porOrigem.get(`${origem}-${id}`) ?? null;
    const temAnalise = !!(base.impacto && base.probabilidade) || !!base.risco_descricao || !!t;
    if (!temAnalise) return;
    const pontos = pontuacao(base.impacto, base.probabilidade);
    const nivelInerente = nivel(base.impacto, base.probabilidade) ?? (base.risco_descricao ? nivelManual ?? null : null);
    let ri = t?.residual_impacto ?? null;
    let rp = t?.residual_probabilidade ?? null;
    let estimado = false;
    if ((!ri || !rp) && t?.resposta === "aceitar" && base.impacto && base.probabilidade) {
      ri = base.impacto;
      rp = base.probabilidade;
      estimado = true;
    }
    const residualNivel = nivel(ri, rp);
    const item: ItemRisco = {
      chave: origem === "avulso" ? chaveRisco("avulso", t!.id) : chaveRisco(origem, id),
      origem,
      origemId: id,
      titulo,
      area,
      descricao: base.risco_descricao ?? null,
      impacto: base.impacto ?? null,
      probabilidade: base.probabilidade ?? null,
      pontos,
      nivel: nivelInerente,
      acao: base.acao_controle ?? null,
      responsavel: base.acao_responsavel ?? null,
      prazo: base.acao_prazo ?? null,
      resposta: t?.resposta ?? null,
      residualImpacto: ri,
      residualProbabilidade: rp,
      residualPontos: pontuacao(ri, rp),
      residualNivel,
      residualEstimado: estimado,
      situacao: "sem_analise",
      acaoVencida: false,
      planoAcao: (t?.acao_id && f.acoes.find((a) => a.id === t.acao_id)) || null,
      tratamento: t,
      hrefOrigem,
    };
    item.situacao = situacaoDoRisco({ ...item, decisao: t?.decisao ?? null });
    const concluida = item.planoAcao?.situacao === "concluida";
    item.acaoVencida = !!item.prazo && item.prazo < hoje && !concluida && ["em_tratamento", "sem_tratamento", "rejeitado"].includes(item.situacao);
    itens.push(item);
  };

  for (const p of f.processos) montar("processo", p.id, p.nome, p.area, p, `inventario/${p.id}`, p.risco);
  for (const c of f.compartilhamentos) {
    const proc = c.processo_id ? f.processos.find((p) => p.id === c.processo_id) : undefined;
    montar("compartilhamento", c.id, `Uso compartilhado com ${c.destino}`, proc?.area ?? c.origem, c, `inventario/compartilhamentos/${c.id}`);
  }
  for (const s of f.sistemas) montar("sistema", s.id, s.nome, s.responsavel_operacao, s, `inventario/sistemas/${s.id}`);
  for (const o of f.fornecedores) montar("fornecedor", o.id, o.nome, o.area, o, `inventario/fornecedores/${o.id}`);
  for (const t of f.tratamentos.filter((x) => x.origem === "avulso"))
    montar("avulso", t.id, t.titulo ?? "Risco sem título", t.area, t, null, null, t);

  const ordem: SituacaoRisco[] = ["sem_tratamento", "rejeitado", "aguardando_diretoria", "em_tratamento", "aceito", "controlado", "aceitavel", "sem_analise"];
  return itens.sort((a, b) => ordem.indexOf(a.situacao) - ordem.indexOf(b.situacao) || (b.pontos ?? 0) - (a.pontos ?? 0) || a.titulo.localeCompare(b.titulo));
}

export function resumoRiscos(itens: ItemRisco[]) {
  const conta = (fn: (i: ItemRisco) => boolean) => itens.filter(fn).length;
  return {
    total: itens.length,
    altos: conta((i) => i.nivel === "alto"),
    medios: conta((i) => i.nivel === "medio"),
    semTratamento: conta((i) => i.situacao === "sem_tratamento" || i.situacao === "rejeitado"),
    aguardando: conta((i) => i.situacao === "aguardando_diretoria"),
    vencidas: conta((i) => i.acaoVencida),
    residualAcimaDeBaixo: conta((i) => i.residualNivel === "medio" || i.residualNivel === "alto"),
  };
}
