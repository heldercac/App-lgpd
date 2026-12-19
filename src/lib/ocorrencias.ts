// Tratamento de ocorrências em 6 fases: incidentes de segurança (art. 48 da LGPD e Res. CD/ANPD nº 15/2024)
// e não conformidades do programa de governança (art. 50). Toda ocorrência relatada passa pela triagem do
// encarregado, que a classifica como incidente, não conformidade ou não aplicável.
import { somarDiasUteis } from "./lgpd";
import type { Incidente } from "./tipos";

export type TipoOcorrencia = "incidente" | "nao_conformidade";
export type Resposta = string | boolean | string[];
export interface RegistroFase {
  respostas: Record<string, Resposta>;
  concluida_em: string | null;
  concluida_por: string | null;
}

type Opcao = { valor: string; rotulo: string };
export type CampoFase =
  | { id: string; tipo: "texto" | "area" | "data" | "numero"; rotulo: string; ajuda?: string }
  | { id: string; tipo: "confirma"; rotulo: string; ajuda?: string }
  | { id: string; tipo: "escolha" | "marcar"; rotulo: string; opcoes: Opcao[]; ajuda?: string }
  | { id: string; tipo: "porques"; rotulo: string; ajuda?: string };

export interface Prazo {
  /** a partir de quando conta */
  base: "conhecimento" | "fase_anterior" | "fase";
  /** para base "fase": de qual fase concluída */
  fase?: number;
  dias: number;
  uteis?: boolean;
  horas?: number;
  rotulo: string;
}

export interface Fase {
  n: number;
  nome: string;
  objetivo: string;
  prazo?: Prazo;
  campos: CampoFase[];
}

// ---------------------------------------------------------------- listas

export const CATEGORIAS_INCIDENTE: Opcao[] = [
  { valor: "vazamento", rotulo: "Vazamento ou exposição de dados" },
  { valor: "acesso_nao_autorizado", rotulo: "Acesso não autorizado" },
  { valor: "envio_indevido", rotulo: "Envio ao destinatário errado" },
  { valor: "perda_furto", rotulo: "Perda ou furto de documento ou equipamento" },
  { valor: "sequestro", rotulo: "Sequestro de dados (ransomware)" },
  { valor: "indisponibilidade", rotulo: "Indisponibilidade ou negação de serviço" },
  { valor: "alteracao", rotulo: "Alteração ou destruição indevida" },
  { valor: "uso_inapropriado", rotulo: "Uso inapropriado (violação de política)" },
  { valor: "outro", rotulo: "Outro" },
];

/** Critérios do art. 5º da Res. CD/ANPD nº 15/2024: basta um, somado ao efeito significativo. */
export const CRITERIOS_RELEVANCIA: Opcao[] = [
  { valor: "sensiveis", rotulo: "Dados pessoais sensíveis" },
  { valor: "vulneraveis", rotulo: "Dados de crianças, adolescentes ou idosos" },
  { valor: "financeiros", rotulo: "Dados financeiros" },
  { valor: "autenticacao", rotulo: "Dados de autenticação em sistemas (senhas, tokens)" },
  { valor: "sigilo", rotulo: "Dados protegidos por sigilo legal, judicial ou profissional" },
  { valor: "larga_escala", rotulo: "Dados em larga escala" },
];

const GRAVIDADE: Opcao[] = [
  { valor: "baixa", rotulo: "Baixa" },
  { valor: "media", rotulo: "Média" },
  { valor: "alta", rotulo: "Alta" },
];

const ORIGENS_NC: Opcao[] = [
  { valor: "interna", rotulo: "Relato interno" },
  { valor: "verificacao", rotulo: "Verificação ou auditoria" },
  { valor: "titular", rotulo: "Titular de dados" },
  { valor: "operador", rotulo: "Operador ou fornecedor" },
  { valor: "cliente", rotulo: "Cliente" },
  { valor: "anpd", rotulo: "ANPD ou outro órgão" },
  { valor: "outra", rotulo: "Outra" },
];

// ---------------------------------------------------------------- fases

export const FASES: Record<TipoOcorrencia, Fase[]> = {
  incidente: [
    {
      n: 1,
      nome: "Identificação",
      objetivo: "Confirmar se o evento é um incidente de segurança com dados pessoais e documentar quem, o quê, onde, quando e como.",
      prazo: { base: "conhecimento", dias: 1, rotulo: "no dia do conhecimento" },
      campos: [
        { id: "onde", tipo: "area", rotulo: "Onde ocorreu?", ajuda: "Sistema, área, local físico." },
        { id: "quem_relatou", tipo: "texto", rotulo: "Quem relatou ou descobriu?" },
        { id: "como", tipo: "area", rotulo: "Como foi descoberto?" },
        { id: "outras_areas", tipo: "area", rotulo: "Outras áreas ou sistemas foram comprometidos? Quais e quando?" },
        { id: "alcance", tipo: "area", rotulo: "Qual o alcance do impacto?" },
        { id: "impacto_negocio", tipo: "area", rotulo: "Qual o impacto nos negócios?" },
        { id: "fonte", tipo: "area", rotulo: "A fonte do incidente foi localizada? Onde, quando e qual é?" },
        { id: "afeta_dados", tipo: "confirma", rotulo: "Confirmado que o incidente afetou dados pessoais", ajuda: "A partir desta confirmação contam os 3 dias úteis para comunicar (Res. 15/2024, art. 6º)." },
      ],
    },
    {
      n: 2,
      nome: "Análise",
      objetivo: "Classificar o incidente, estimar titulares e dados afetados e avaliar se pode acarretar risco ou dano relevante aos titulares.",
      prazo: { base: "conhecimento", dias: 2, uteis: true, rotulo: "2 dias úteis do conhecimento (sugerido, para caber no prazo de comunicação)" },
      campos: [
        { id: "categoria", tipo: "escolha", rotulo: "Tipo de incidente", opcoes: CATEGORIAS_INCIDENTE },
        { id: "gravidade", tipo: "escolha", rotulo: "Gravidade", opcoes: GRAVIDADE },
        { id: "titulares", tipo: "numero", rotulo: "Titulares afetados (estimativa)" },
        { id: "dados", tipo: "texto", rotulo: "Dados pessoais afetados", ajuda: "Ex.: nome, CPF, dados de saúde." },
        { id: "relacao_titulares", tipo: "texto", rotulo: "Quem são os titulares", ajuda: "Ex.: colaboradores, pacientes, clientes; país de residência." },
        { id: "criterios", tipo: "marcar", rotulo: "O incidente envolve", opcoes: CRITERIOS_RELEVANCIA },
        {
          id: "efeito_significativo",
          tipo: "confirma",
          rotulo: "Pode afetar significativamente interesses e direitos fundamentais dos titulares",
          ajuda: "Ex.: impedir o exercício de direitos ou causar dano material ou moral, como discriminação, fraude financeira, roubo de identidade ou dano à imagem (Res. 15/2024, art. 5º, § 1º).",
        },
        { id: "medidas_protecao", tipo: "area", rotulo: "Medidas de segurança que protegiam os dados", ajuda: "Ex.: criptografia, senha, controle de acesso." },
        { id: "justificativa", tipo: "area", rotulo: "Conclusão da análise", ajuda: "Registre o raciocínio, inclusive quando concluir que não é preciso comunicar." },
      ],
    },
    {
      n: 3,
      nome: "Contenção",
      objetivo: "Limitar o dano o mais rápido possível sem destruir evidências.",
      campos: [
        { id: "isolado", tipo: "confirma", rotulo: "O problema foi isolado e os sistemas afetados estão separados dos demais" },
        { id: "evidencias", tipo: "confirma", rotulo: "Cópias e evidências foram preservadas para análise posterior" },
        { id: "evidencias_seguras", tipo: "confirma", rotulo: "As evidências estão guardadas em local seguro" },
        { id: "documentado", tipo: "confirma", rotulo: "Todas as ações desde o incidente estão documentadas" },
        { id: "senhas", tipo: "confirma", rotulo: "Senhas e acessos comprometidos foram trocados ou revogados (quando aplicável)" },
        { id: "acoes_contencao", tipo: "area", rotulo: "Ações de contenção (curto e longo prazo)" },
      ],
    },
    {
      n: 4,
      nome: "Recuperação",
      objetivo: "Restaurar os sistemas e processos afetados com segurança e reforçar as defesas.",
      campos: [
        { id: "limpo", tipo: "confirma", rotulo: "Conteúdo malicioso e artefatos foram removidos" },
        { id: "corrigido", tipo: "confirma", rotulo: "Os sistemas afetados foram corrigidos e reforçados contra novos ataques" },
        { id: "restaurado_em", tipo: "data", rotulo: "Data de retorno à operação normal" },
        { id: "monitoramento", tipo: "area", rotulo: "Como e por quanto tempo os sistemas restaurados serão monitorados" },
        { id: "acoes_recuperacao", tipo: "area", rotulo: "Ações de recuperação" },
      ],
    },
    {
      n: 5,
      nome: "Comunicação",
      objetivo: "Comunicar a ANPD e os titulares quando o incidente puder acarretar risco ou dano relevante (art. 48).",
      prazo: { base: "conhecimento", dias: 3, uteis: true, rotulo: "3 dias úteis do conhecimento (Res. CD/ANPD nº 15/2024, arts. 6º e 9º)" },
      campos: [
        { id: "comunicado_anpd_em", tipo: "data", rotulo: "Comunicado à ANPD em" },
        { id: "protocolo_anpd", tipo: "texto", rotulo: "Número do processo ou protocolo na ANPD" },
        { id: "comunicado_titulares_em", tipo: "data", rotulo: "Comunicado aos titulares em" },
        { id: "meio_titulares", tipo: "texto", rotulo: "Meio usado para comunicar os titulares", ajuda: "Individual (e-mail, carta, mensagem) sempre que possível." },
        { id: "motivo_atraso", tipo: "area", rotulo: "Motivo do atraso, se a comunicação passou do prazo" },
        { id: "sem_comunicacao", tipo: "area", rotulo: "Se não houve comunicação, por quê", ajuda: "Ex.: a análise concluiu que não há risco ou dano relevante." },
      ],
    },
    {
      n: 6,
      nome: "Lições aprendidas",
      objetivo: "Revisar o incidente com a equipe, registrar a causa e o que melhorar.",
      prazo: { base: "fase", fase: 4, dias: 14, rotulo: "2 semanas após a recuperação" },
      campos: [
        { id: "reuniao_em", tipo: "data", rotulo: "Reunião de lições aprendidas em" },
        { id: "participantes", tipo: "texto", rotulo: "Participantes" },
        { id: "causa_raiz", tipo: "area", rotulo: "Causa raiz" },
        { id: "o_que_melhorar", tipo: "area", rotulo: "O que poderia ter sido melhor na resposta" },
        { id: "acoes_melhoria", tipo: "area", rotulo: "Ações de melhoria", ajuda: "Uma por linha. Podem ser enviadas ao plano de ação." },
        { id: "relatorio_completo", tipo: "confirma", rotulo: "O relatório do incidente responde quem, o quê, onde, por quê e como em todas as fases" },
      ],
    },
  ],
  nao_conformidade: [
    {
      n: 1,
      nome: "Relato",
      objetivo: "Registrar o desvio relatado por colaborador, operador, cliente, titular ou terceiro.",
      campos: [
        { id: "quem_relatou", tipo: "texto", rotulo: "Quem relatou" },
        { id: "evidencia", tipo: "area", rotulo: "Evidências ou detalhes do relato" },
      ],
    },
    {
      n: 2,
      nome: "Classificação",
      objetivo: "Triagem do encarregado: origem, impacto, riscos e eventos anteriores, e encaminhamento à área responsável.",
      campos: [
        { id: "origem", tipo: "escolha", rotulo: "Origem", opcoes: ORIGENS_NC },
        { id: "gravidade", tipo: "escolha", rotulo: "Impacto", opcoes: GRAVIDADE },
        { id: "area", tipo: "texto", rotulo: "Área responsável pelo tratamento" },
        { id: "riscos", tipo: "area", rotulo: "Riscos relacionados" },
        { id: "eventos_anteriores", tipo: "area", rotulo: "Eventos anteriores semelhantes" },
        { id: "area_avisada", tipo: "confirma", rotulo: "A área foi avisada de imediato (impacto iminente ou real)" },
      ],
    },
    {
      n: 3,
      nome: "Ação imediata",
      objetivo: "Mitigar o impacto e restabelecer o processo ou ativo às condições normais.",
      prazo: { base: "fase_anterior", dias: 0, horas: 48, rotulo: "48 horas" },
      campos: [
        { id: "acao_imediata", tipo: "area", rotulo: "Ação imediata realizada" },
        { id: "responsavel", tipo: "texto", rotulo: "Responsável" },
        { id: "normalizado", tipo: "confirma", rotulo: "O processo ou ativo voltou às condições normais" },
      ],
    },
    {
      n: 4,
      nome: "Investigação",
      objetivo: "Encontrar a causa raiz. Recomenda-se a técnica dos 5 porquês.",
      prazo: { base: "fase_anterior", dias: 7, rotulo: "7 dias" },
      campos: [
        { id: "porques", tipo: "porques", rotulo: "5 porquês", ajuda: "Pergunte “por quê?” a cada resposta até chegar à causa." },
        { id: "causa_raiz", tipo: "area", rotulo: "Causa raiz" },
        { id: "causas_secundarias", tipo: "area", rotulo: "Causas secundárias ou indiretas" },
      ],
    },
    {
      n: 5,
      nome: "Ação corretiva",
      objetivo: "Definir e implantar ações sobre a causa raiz, validadas pelo encarregado.",
      prazo: { base: "fase_anterior", dias: 30, rotulo: "30 dias" },
      campos: [
        { id: "acoes", tipo: "area", rotulo: "Ações corretivas", ajuda: "Uma por linha. Podem ser enviadas ao plano de ação." },
        { id: "prazo_implantacao", tipo: "data", rotulo: "Prazo de implantação" },
        { id: "validado", tipo: "confirma", rotulo: "Plano validado pelo encarregado" },
        { id: "implantado", tipo: "confirma", rotulo: "Ações implantadas" },
      ],
    },
    {
      n: 6,
      nome: "Avaliação de eficácia",
      objetivo: "Verificar se as ações eliminaram a causa. Feita por quem abriu o relato ou, na falta, pelo encarregado.",
      prazo: { base: "fase_anterior", dias: 30, rotulo: "30 dias após a implantação" },
      campos: [
        {
          id: "eficaz",
          tipo: "escolha",
          rotulo: "Resultado",
          opcoes: [
            { valor: "sim", rotulo: "Eficaz: a causa foi eliminada" },
            { valor: "nao", rotulo: "Não eficaz: voltar para ação corretiva" },
          ],
        },
        { id: "evidencia_eficacia", tipo: "area", rotulo: "Evidência da avaliação" },
        { id: "avaliado_por", tipo: "texto", rotulo: "Avaliado por" },
      ],
    },
  ],
};

export const ROTULO_TIPO: Record<TipoOcorrencia, string> = { incidente: "Incidente de segurança", nao_conformidade: "Não conformidade" };

// ---------------------------------------------------------------- cálculos

/** Primeira fase não concluída (7 = todas concluídas). */
export function faseAtual(o: Pick<Incidente, "fases">) {
  for (let n = 1; n <= 6; n++) if (!o.fases?.[String(n)]?.concluida_em) return n;
  return 7;
}

export function resposta(o: Pick<Incidente, "fases">, fase: number, campo: string) {
  return o.fases?.[String(fase)]?.respostas?.[campo];
}

/** Avaliação de risco ou dano relevante (Res. 15/2024, art. 5º): efeito significativo + ao menos um critério. */
export function avaliarRelevancia(o: Pick<Incidente, "fases">): { relevante: boolean | null; criterios: string[] } {
  const criterios = (resposta(o, 2, "criterios") as string[] | undefined) ?? [];
  const efeito = resposta(o, 2, "efeito_significativo");
  if (efeito === undefined && criterios.length === 0) return { relevante: null, criterios };
  return { relevante: efeito === true && criterios.length > 0, criterios };
}

/** Data-limite de uma fase, quando há prazo e a base já é conhecida. */
export function prazoDaFase(o: Incidente, fase: Fase): Date | null {
  const p = fase.prazo;
  if (!p) return null;
  let base: string | null | undefined;
  if (p.base === "conhecimento") base = o.detectado_em;
  else if (p.base === "fase") base = o.fases?.[String(p.fase)]?.concluida_em;
  else base = fase.n > 1 ? o.fases?.[String(fase.n - 1)]?.concluida_em : o.detectado_em;
  if (!base) return null;
  const d = new Date(base);
  if (p.horas) return new Date(d.getTime() + p.horas * 3_600_000);
  if (p.uteis) return somarDiasUteis(d, p.dias);
  return new Date(d.getTime() + p.dias * 86_400_000);
}

/** Prazo da ANPD para comunicar (3 dias úteis do conhecimento), só para incidentes ainda não comunicados. */
export function prazoComunicacao(o: Incidente): Date | null {
  if (o.tipo !== "incidente" || o.situacao === "encerrado") return null;
  const r = avaliarRelevancia(o);
  if (r.relevante === false) return null;
  if (o.comunicado_anpd) return null;
  return somarDiasUteis(new Date(o.detectado_em), 3);
}

/** Próximo prazo a vencer da ocorrência, com o que ele se refere. */
export function proximoPrazo(o: Incidente): { data: Date; rotulo: string } | null {
  if (o.situacao === "encerrado" || !o.tipo) return null;
  const opcoes: { data: Date; rotulo: string }[] = [];
  const com = prazoComunicacao(o);
  if (com) opcoes.push({ data: com, rotulo: "Comunicação à ANPD" });
  const n = faseAtual(o);
  const fase = FASES[o.tipo].find((f) => f.n === n);
  const pf = fase && prazoDaFase(o, fase);
  if (fase && pf) opcoes.push({ data: pf, rotulo: fase.nome });
  return opcoes.sort((a, b) => a.data.getTime() - b.data.getTime())[0] ?? null;
}

/** Resposta em texto legível, para relatório e minutas. */
export function respostaLegivel(c: CampoFase, v: Resposta | undefined): string | null {
  if (v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) return null;
  switch (c.tipo) {
    case "confirma":
      return v === true ? "Sim" : "Não";
    case "escolha":
      return c.opcoes.find((o) => o.valor === v)?.rotulo ?? String(v);
    case "marcar":
      return (v as string[]).map((x) => c.opcoes.find((o) => o.valor === x)?.rotulo ?? x).join("; ");
    case "porques":
      return (v as string[]).map((x, i) => `${i + 1}. ${x}`).join("\n");
    case "data": {
      const [a, m, d] = String(v).split("-");
      return d ? `${d}/${m}/${a}` : String(v);
    }
    default:
      return String(v);
  }
}
