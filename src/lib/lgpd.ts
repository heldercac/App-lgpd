// Tabelas de referência da LGPD (Lei 13.709/2018) usadas nos formulários.

export const BASES_LEGAIS = [
  { valor: "consentimento", rotulo: "Consentimento", artigo: "Art. 7º, I" },
  { valor: "obrigacao_legal", rotulo: "Cumprimento de obrigação legal ou regulatória", artigo: "Art. 7º, II" },
  { valor: "politicas_publicas", rotulo: "Execução de políticas públicas", artigo: "Art. 7º, III" },
  { valor: "pesquisa", rotulo: "Estudos por órgão de pesquisa", artigo: "Art. 7º, IV" },
  { valor: "contrato", rotulo: "Execução de contrato ou procedimentos preliminares", artigo: "Art. 7º, V" },
  { valor: "exercicio_direitos", rotulo: "Exercício regular de direitos", artigo: "Art. 7º, VI" },
  { valor: "protecao_vida", rotulo: "Proteção da vida ou incolumidade física", artigo: "Art. 7º, VII" },
  { valor: "tutela_saude", rotulo: "Tutela da saúde", artigo: "Art. 7º, VIII" },
  { valor: "legitimo_interesse", rotulo: "Legítimo interesse", artigo: "Art. 7º, IX" },
  { valor: "protecao_credito", rotulo: "Proteção do crédito", artigo: "Art. 7º, X" },
] as const;

export function rotuloBaseLegal(valor: string) {
  return BASES_LEGAIS.find((b) => b.valor === valor)?.rotulo ?? valor;
}

export function artigoBaseLegal(valor: string) {
  return BASES_LEGAIS.find((b) => b.valor === valor)?.artigo ?? "";
}

// Direitos do titular — art. 18 e art. 20
export const TIPOS_SOLICITACAO = [
  "Confirmação da existência de tratamento",
  "Acesso aos dados",
  "Correção de dados",
  "Anonimização, bloqueio ou eliminação",
  "Portabilidade",
  "Eliminação de dados tratados com consentimento",
  "Informação sobre compartilhamento",
  "Revogação do consentimento",
  "Oposição ao tratamento",
  "Revisão de decisão automatizada",
] as const;

export const CATEGORIAS_TITULARES = [
  "Colaboradores",
  "Candidatos",
  "Clientes",
  "Fornecedores",
  "Visitantes",
  "Prestadores de serviço",
  "Dependentes",
];

export const AREAS = [
  "Recursos Humanos",
  "Comercial",
  "Financeiro",
  "Compras",
  "Produção",
  "Segurança do Trabalho",
  "TI",
  "Jurídico",
  "Marketing",
  "Portaria",
];

export const ROTULOS = {
  risco: { baixo: "Baixo", medio: "Médio", alto: "Alto" },
  gravidade: { baixa: "Baixa", media: "Média", alta: "Alta" },
  situacaoCliente: { implantacao: "Em implantação", manutencao: "Em manutenção", pausado: "Pausado" },
  situacaoSolicitacao: {
    recebida: "Recebida",
    em_analise: "Em análise",
    respondida: "Respondida",
    indeferida: "Indeferida",
  },
  situacaoIncidente: { aberto: "Aberto", em_tratamento: "Em tratamento", encerrado: "Encerrado" },
  situacaoAcao: { a_fazer: "A fazer", em_andamento: "Em andamento", concluida: "Concluída" },
} as const;

/** Soma dias úteis (seg–sex). Feriados não são considerados. */
export function somarDiasUteis(data: Date, dias: number) {
  const d = new Date(data);
  let restantes = dias;
  while (restantes > 0) {
    d.setDate(d.getDate() + 1);
    const dia = d.getDay();
    if (dia !== 0 && dia !== 6) restantes--;
  }
  return d;
}

/** Prazo de comunicação à ANPD: 3 dias úteis do conhecimento (Res. CD/ANPD nº 15/2024). */
export function prazoAnpd(detectadoEm: string) {
  return somarDiasUteis(new Date(detectadoEm), 3);
}

export function diasAte(data: string | Date) {
  const alvo = new Date(data);
  const hoje = new Date();
  alvo.setHours(0, 0, 0, 0);
  hoje.setHours(0, 0, 0, 0);
  return Math.round((alvo.getTime() - hoje.getTime()) / 86_400_000);
}

const fmtData = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const fmtCurta = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" });

export function formatarData(data: string | Date | null) {
  if (!data) return "—";
  return fmtData.format(new Date(data));
}

export function formatarDataCurta(data: string | Date | null) {
  if (!data) return "—";
  return fmtCurta.format(new Date(data)).replace(".", "");
}

export function descreverPrazo(dias: number) {
  if (dias < 0) return `vencido há ${-dias} ${-dias === 1 ? "dia" : "dias"}`;
  if (dias === 0) return "vence hoje";
  if (dias === 1) return "vence amanhã";
  return `${dias} dias`;
}

export function gerarSlug(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}
