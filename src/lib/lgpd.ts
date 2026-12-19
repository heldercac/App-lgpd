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

// Dados sensíveis só podem ser tratados com as hipóteses do art. 11
export const BASES_LEGAIS_SENSIVEIS = [
  { valor: "art11_consentimento", rotulo: "Consentimento específico e destacado", artigo: "Art. 11, I" },
  { valor: "art11_obrigacao_legal", rotulo: "Cumprimento de obrigação legal ou regulatória", artigo: "Art. 11, II, a" },
  { valor: "art11_politicas_publicas", rotulo: "Execução de políticas públicas", artigo: "Art. 11, II, b" },
  { valor: "art11_pesquisa", rotulo: "Estudos por órgão de pesquisa", artigo: "Art. 11, II, c" },
  { valor: "art11_exercicio_direitos", rotulo: "Exercício regular de direitos, inclusive em contrato", artigo: "Art. 11, II, d" },
  { valor: "art11_protecao_vida", rotulo: "Proteção da vida ou incolumidade física", artigo: "Art. 11, II, e" },
  { valor: "art11_tutela_saude", rotulo: "Tutela da saúde", artigo: "Art. 11, II, f" },
  { valor: "art11_prevencao_fraude", rotulo: "Prevenção à fraude e segurança do titular", artigo: "Art. 11, II, g" },
] as const;

const TODAS_BASES = [...BASES_LEGAIS, ...BASES_LEGAIS_SENSIVEIS];

export function rotuloBaseLegal(valor: string) {
  return TODAS_BASES.find((b) => b.valor === valor)?.rotulo ?? valor;
}

export function artigoBaseLegal(valor: string) {
  return TODAS_BASES.find((b) => b.valor === valor)?.artigo ?? "";
}

export function baseLegalDeSensivel(valor: string) {
  return valor.startsWith("art11_");
}

// ------------------------------------------------------------------
// Listas do registro das operações de tratamento (art. 37)
// ------------------------------------------------------------------
export const VOLUMES = ["< 6", "6 a 20", "21 a 100", "101 a 250", "251 a 1.000", "1.001 a 20.000", "> 20.000"];
export const FREQUENCIAS = ["Sob demanda", "Horária", "Diária", "Semanal", "Mensal", "Anual", "Outra"];
export const MEIOS = ["Eletrônico", "Papel", "Eletrônico e papel"];
// Agentes de tratamento (art. 5º, VI, VII e IX). "Controlador conjunto" vem do guia de agentes da ANPD.
export const PAPEIS = ["Controlador", "Operador", "Controlador conjunto"];
// Operações de tratamento, nos termos do art. 5º, X
export const TRATAMENTOS = [
  "Coleta", "Produção", "Recepção", "Classificação", "Utilização", "Acesso", "Reprodução", "Transmissão", "Distribuição",
  "Processamento", "Arquivamento", "Armazenamento", "Eliminação", "Avaliação ou controle", "Modificação", "Comunicação",
  "Transferência", "Difusão", "Extração",
];
// Hipóteses em que a conservação é autorizada após o término do tratamento (art. 16)
export const CONSERVACAO = [
  "Cumprimento de obrigação legal ou regulatória (art. 16, I)",
  "Estudo por órgão de pesquisa (art. 16, II)",
  "Transferência a terceiro (art. 16, III)",
  "Uso exclusivo do controlador, anonimizados (art. 16, IV)",
];
export const METODOS_TRANSFERENCIA = [
  "Sistema (CRM, ERP, ITSM)",
  "Integração entre sistemas (API)",
  "Armazenamento em nuvem com controle de acesso",
  "Transferência de arquivo com segurança",
  "Transferência de arquivo sem segurança",
  "Rede interna",
  "E-mail criptografado",
  "E-mail comum",
  "Mensageiro (WhatsApp, Telegram)",
  "Documento físico entregue em mãos",
  "Correios",
  "Outro",
];
export const HOSPEDAGENS = ["Local (servidor próprio)", "Nuvem (SaaS)", "Nuvem (IaaS/PaaS)", "Data center terceirizado", "Arquivo físico"];
export const CRITICIDADES = ["Baixa", "Média", "Alta"];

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
  "Ex-colaboradores",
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
