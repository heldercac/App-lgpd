import type { Controles } from "./controles";

export type Risco = "baixo" | "medio" | "alto";

export type SituacaoCliente = "implantacao" | "manutencao" | "pausado";

export interface Cliente {
  id: string;
  razao_social: string;
  nome_fantasia: string | null;
  cnpj: string | null;
  setor: string | null;
  encarregado_nome: string | null;
  encarregado_email: string | null;
  slug: string;
  situacao: SituacaoCliente;
  criado_em: string;
}

export interface Processo {
  id: string;
  cliente_id: string;
  nome: string;
  area: string;
  finalidade: string;
  base_legal: string;
  categorias_titulares: string[];
  dados_pessoais: string[];
  dados_sensiveis: boolean;
  compartilhamento: string | null;
  retencao: string | null;
  transferencia_internacional: boolean;
  risco: Risco;
  responsavel: string | null;
  atualizado_em: string;
  // Campos complementares do registro das operações de tratamento (art. 37)
  codigo?: string | null;
  descricao?: string | null;
  proposito?: string | null;
  volume?: string | null;
  meio?: string | null;
  papel?: string | null;
  infraestrutura?: string | null;
  acesso?: string | null;
  tratamentos?: string[];
  frequencia?: string | null;
  detalhamento_base?: string | null;
  base_retencao?: string | null;
  transferencia_interna?: string | null;
  sistema_ids?: string[];
  fornecedor_ids?: string[];
  precisa_consentimento?: boolean | null;
  quando_coleta?: string | null;
  onde_coleta?: string | null;
  exclusao_possivel?: boolean | null;
  observacoes?: string | null;
  risco_descricao?: string | null;
  impacto?: number | null;
  probabilidade?: number | null;
  acao_controle?: string | null;
  acao_prazo?: string | null;
  acao_responsavel?: string | null;
}

/** Campos de análise de risco, comuns a processos, compartilhamentos, sistemas e fornecedores. */
export interface AnaliseRisco {
  risco_descricao: string | null;
  impacto: number | null;
  probabilidade: number | null;
  acao_controle: string | null;
  acao_prazo: string | null;
  acao_responsavel: string | null;
}

export interface Compartilhamento extends AnaliseRisco {
  id: string;
  cliente_id: string;
  processo_id: string | null;
  origem: string | null;
  destino: string;
  dados: string | null;
  dados_sensiveis: boolean;
  meio: string | null;
  volume: string | null;
  frequencia: string | null;
  metodo: string | null;
  internacional: boolean;
  observacoes: string | null;
}

export interface Sistema extends AnaliseRisco {
  id: string;
  cliente_id: string;
  nome: string;
  hospedagem: string | null;
  certificacoes: string | null;
  responsavel_ambiente: string | null;
  responsavel_operacao: string | null;
  localizacao: string | null;
  observacoes: string | null;
  /** Medidas de segurança (art. 46), por código de controle da ISO 27001 */
  controles?: Controles;
}

export interface Fornecedor extends AnaliseRisco {
  id: string;
  cliente_id: string;
  nome: string;
  razao_social: string | null;
  cnpj: string | null;
  contrato: string | null;
  area: string | null;
  objeto: string | null;
  inicio: string | null;
  vigencia: string | null;
  renovacao: string | null;
  criticidade: string | null;
  tipos_dados: string | null;
  comentarios: string | null;
  encarregado_nome: string | null;
  encarregado_email: string | null;
  qualificacao_tipo: string | null;
  qualificacao_data: string | null;
  qualificacao_resultado: string | null;
  /** Papel do terceiro: operador (padrão), controlador ou controlador conjunto (lib/agentes.ts) */
  papel?: "operador" | "controlador" | "controlador_conjunto" | null;
  /** Instrumento contratual: aditivo de proteção de dados (operador), cláusula de uso compartilhado
   *  (controlador) ou acordo de controladoria conjunta */
  aditivo_enviado_em?: string | null;
  aditivo_assinado_em?: string | null;
}

export type NovoCompartilhamento = Omit<Compartilhamento, "id">;
export type NovoSistema = Omit<Sistema, "id">;
export type NovoFornecedor = Omit<Fornecedor, "id">;

export type SituacaoSolicitacao = "recebida" | "em_analise" | "respondida" | "indeferida";

export interface Solicitacao {
  id: string;
  cliente_id: string;
  protocolo: string;
  titular_nome: string;
  titular_email: string;
  tipo: string;
  descricao: string | null;
  situacao: SituacaoSolicitacao;
  canal: string;
  recebida_em: string;
  prazo_em: string;
  respondida_em: string | null;
  resposta: string | null;
}

export type SituacaoIncidente = "aberto" | "em_tratamento" | "encerrado";

export interface Incidente {
  id: string;
  cliente_id: string;
  titulo: string;
  descricao: string | null;
  detectado_em: string;
  gravidade: "baixa" | "media" | "alta";
  titulares_afetados: number | null;
  dados_afetados: string | null;
  situacao: SituacaoIncidente;
  comunicado_anpd: boolean;
  comunicado_titulares: boolean;
  // Tratamento em 6 fases (lib/ocorrencias.ts)
  /** null = ocorrência relatada, ainda não classificada pelo encarregado */
  tipo?: "incidente" | "nao_conformidade" | null;
  fases?: Record<string, { respostas: Record<string, string | boolean | string[]>; concluida_em: string | null; concluida_por: string | null }>;
  categoria?: string | null;
  area?: string | null;
  relatado_por?: string | null;
  relatado_contato?: string | null;
  /** avaliação de risco ou dano relevante (Res. CD/ANPD nº 15/2024, art. 5º) */
  risco_relevante?: boolean | null;
  comunicado_anpd_em?: string | null;
  comunicado_titulares_em?: string | null;
  /** ações criadas no plano de ação */
  acao_ids?: string[];
  encerrado_em?: string | null;
  /** encerrada na triagem como não aplicável */
  nao_aplicavel?: boolean;
}

export type SituacaoAcao = "a_fazer" | "em_andamento" | "concluida";

export interface Acao {
  id: string;
  cliente_id: string;
  titulo: string;
  area: string | null;
  prioridade: "baixa" | "media" | "alta";
  responsavel: string | null;
  prazo: string | null;
  situacao: SituacaoAcao;
  criado_em: string;
  /** quando foi marcada como concluída */
  concluida_em?: string | null;
}

export type NovoCliente = Omit<Cliente, "id" | "criado_em">;
export type NovoProcesso = Omit<Processo, "id" | "atualizado_em">;
export type NovaSolicitacao = Pick<
  Solicitacao,
  "cliente_id" | "titular_nome" | "titular_email" | "tipo" | "descricao" | "canal"
>;
export type NovoIncidente = Omit<Incidente, "id" | "situacao" | "comunicado_anpd" | "comunicado_titulares">;
export type NovaAcao = Omit<Acao, "id" | "situacao" | "criado_em" | "concluida_em">;

export interface Avaliacao {
  id: string;
  cliente_id: string;
  modelo: string;
  titulo: string;
  respondente_nome: string | null;
  respondente_email: string | null;
  token: string;
  situacao: "aberta" | "respondida";
  respostas: Record<string, { valor: "sim" | "parcial" | "nao" | "na"; obs?: string }>;
  nota: number | null;
  plano_gerado: boolean;
  criado_em: string;
  respondida_em: string | null;
  /** Preenchido quando a avaliação é de um operador */
  fornecedor_id?: string | null;
}

export type NovaAvaliacao = Pick<Avaliacao, "cliente_id" | "modelo" | "titulo" | "respondente_nome" | "respondente_email" | "fornecedor_id">;

// ------------------------------------------------------------ biblioteca de documentos

export type SituacaoDocumento = "rascunho" | "em_revisao" | "aprovado";

export interface VersaoDocumento {
  versao: number;
  aprovado_em: string;
  aprovado_por: string;
  alteracoes: string | null;
  conteudo: string;
}

export interface Documento {
  id: string;
  cliente_id: string;
  /** id do modelo em lib/documentos/modelos.ts (ou "livre") */
  modelo: string;
  titulo: string;
  /** código interno de controle do cliente, ex.: POL-01 */
  codigo: string | null;
  parametros: Record<string, string>;
  conteudo: string;
  situacao: SituacaoDocumento;
  /** última versão aprovada (0 = nunca aprovado) */
  versao: number;
  aprovado_em: string | null;
  aprovado_por: string | null;
  proxima_revisao: string | null;
  versoes: VersaoDocumento[];
  criado_em: string;
  atualizado_em: string;
}

// ------------------------------------------------------------ gestão de riscos

export type OrigemRisco = "processo" | "compartilhamento" | "sistema" | "fornecedor" | "avulso";
/** Resposta ao risco (método de gestão de riscos; não é termo da LGPD) */
export type RespostaRisco = "mitigar" | "aceitar" | "transferir" | "evitar";

/**
 * Tratamento de um risco. Para riscos que vêm do registro das operações, a descrição, a análise
 * inerente e a ação ficam no próprio registro de origem; aqui ficam só a resposta, o risco residual
 * e a decisão da diretoria. Riscos avulsos (origem "avulso") guardam tudo aqui.
 */
export interface TratamentoRisco extends AnaliseRisco {
  id: string;
  cliente_id: string;
  origem: OrigemRisco;
  origem_id: string | null;
  /** só para riscos avulsos */
  titulo: string | null;
  area: string | null;
  resposta: RespostaRisco | null;
  residual_impacto: number | null;
  residual_probabilidade: number | null;
  justificativa: string | null;
  decisao: "aceito" | "rejeitado" | null;
  decidido_por: string | null;
  decidido_em: string | null;
  observacao_decisao: string | null;
  /** ação criada no plano de ação a partir deste risco */
  acao_id: string | null;
  atualizado_em: string;
}

// ------------------------------------------------ relatório mensal do encarregado

export interface RelatorioMensal {
  id: string;
  cliente_id: string;
  /** "AAAA-MM" */
  mes: string;
  /** análise do período, escrita pelo encarregado ou pela consultoria */
  comentarios: string | null;
  proximos_passos: string | null;
  emitido_em: string | null;
  emitido_por: string | null;
  atualizado_em: string;
}

// ------------------------------------------------ revisão periódica do mapa de riscos

/** Retrato de um risco no momento da revisão, para comparar com a revisão seguinte. */
export interface RiscoRetratado {
  chave: string;
  titulo: string;
  origem: OrigemRisco;
  pontos: number | null;
  nivel: Risco | null;
  residualPontos: number | null;
  residualNivel: Risco | null;
  situacao: string;
}

export interface RevisaoRiscos {
  id: string;
  cliente_id: string;
  /** AAAA-MM-DD */
  realizada_em: string;
  participantes: string | null;
  /** mudanças no período que afetam os riscos */
  contexto: string | null;
  conclusoes: string | null;
  /** propostas de ação, uma por linha */
  propostas: string | null;
  acao_ids: string[];
  apresentada_diretoria_em: string | null;
  proxima_em: string;
  resumo: { total: number; altos: number; medios: number; semTratamento: number; aguardando: number; vencidas: number; residualAcimaDeBaixo: number };
  riscos: RiscoRetratado[];
  registrado_por: string | null;
  criado_em: string;
}

// ---------------------------------------------------------------------------------------------
// Relatório de impacto à proteção de dados pessoais (arts. 5º, XVII, e 38)

export type SituacaoRelatorioImpacto = "rascunho" | "em_revisao" | "aprovado";

export interface RiscoImpacto {
  id: string;
  /** id do catálogo (lib/impacto.ts) ou "livre" */
  origem: string;
  descricao: string;
  /** como o risco pode se concretizar neste tratamento */
  causa: string | null;
  impacto: number | null;
  probabilidade: number | null;
  medidas: string | null;
  /** medidas já adotadas ou ainda planejadas */
  medidas_situacao: "adotadas" | "planejadas" | null;
  impacto_residual: number | null;
  probabilidade_residual: number | null;
  responsavel: string | null;
  prazo: string | null;
}

export interface VersaoImpacto {
  versao: number;
  aprovado_em: string;
  aprovado_por: string | null;
  conteudo: string;
}

export interface RelatorioImpacto {
  id: string;
  cliente_id: string;
  titulo: string;
  codigo: string | null;
  processo_ids: string[];
  /** ids de MOTIVOS_IMPACTO */
  motivos: string[];
  /** ids de CRITERIOS_ALTO_RISCO marcados */
  criterios: string[];
  natureza: string | null;
  escopo: string | null;
  contexto: string | null;
  finalidade: string | null;
  necessidade: string | null;
  seguranca: string | null;
  partes_consultadas: string | null;
  riscos: RiscoImpacto[];
  conclusao: string | null;
  parecer_encarregado: string | null;
  situacao: SituacaoRelatorioImpacto;
  /** última versão aprovada (0 = nunca aprovado) */
  versao: number;
  aprovado_em: string | null;
  aprovado_por: string | null;
  proxima_revisao: string | null;
  versoes: VersaoImpacto[];
  acao_ids: string[];
  criado_em: string;
  atualizado_em: string;
}

// ---------------------------------------------------------------------------------------------
// Avaliação de legítimo interesse (arts. 7º, IX, e 10): teste em três fases

export type RespostaLegitimo = "sim" | "parcial" | "nao";
export type ConclusaoLegitimo = "favoravel" | "favoravel_salvaguardas" | "desfavoravel";

export interface VersaoLegitimo {
  versao: number;
  aprovado_em: string;
  aprovado_por: string | null;
  conteudo: string;
}

export interface AvaliacaoLegitimoInteresse {
  id: string;
  cliente_id: string;
  processo_id: string;
  titulo: string;
  /** de quem é o interesse: do próprio controlador ou de terceiro (art. 7º, IX) */
  interessado: "controlador" | "terceiro";
  /** qual é o interesse e o benefício esperado */
  interesse: string | null;
  respostas: Record<string, { resposta: RespostaLegitimo | null; justificativa: string | null }>;
  salvaguardas: string | null;
  conclusao: ConclusaoLegitimo | null;
  parecer: string | null;
  situacao: "rascunho" | "aprovado";
  versao: number;
  aprovado_em: string | null;
  aprovado_por: string | null;
  proxima_revisao: string | null;
  versoes: VersaoLegitimo[];
  acao_ids: string[];
  criado_em: string;
  atualizado_em: string;
}

// ---------------------------------------------------------------------------------------------
// Transferência internacional de dados (arts. 33 a 36; Res. CD/ANPD nº 19/2024)

export interface TransferenciaInternacional {
  id: string;
  cliente_id: string;
  processo_ids: string[];
  /** quem recebe os dados no exterior */
  destinatario: string;
  fornecedor_id: string | null;
  sistema_id: string | null;
  /** país ou países de destino, inclusive onde estão os subcontratados */
  paises: string | null;
  /** papel do destinatário */
  papel_destinatario: "operador" | "controlador" | null;
  dados: string | null;
  dados_sensiveis: boolean;
  finalidade: string | null;
  /** id de MECANISMOS (art. 33) */
  mecanismo: string | null;
  mecanismo_detalhe: string | null;
  /** data em que o instrumento (cláusulas, contrato, consentimento) foi assinado ou incluído */
  instrumento_em: string | null;
  respostas: Record<string, { resposta: "sim" | "parcial" | "nao" | null; observacao: string | null }>;
  medidas: string | null;
  conclusao: string | null;
  avaliado_em: string | null;
  avaliado_por: string | null;
  proxima_revisao: string | null;
  acao_ids: string[];
  criado_em: string;
  atualizado_em: string;
}

// ------------------------------------------------ ações educativas (arts. 41, § 2º, III, e 50)

export type TipoAcaoEducativa = "integracao" | "reciclagem" | "especifica" | "palestra" | "comunicado";
export type SituacaoAcaoEducativa = "planejada" | "realizada" | "cancelada";
export type ResultadoEficacia = "eficaz" | "parcial" | "nao_eficaz";

/** Só nome e área (art. 6º, III: necessidade). */
export interface ParticipanteAcaoEducativa {
  nome: string;
  area: string | null;
  presente: boolean;
  /** nota da avaliação de aprendizagem, de 0 a 10, quando houver */
  nota: number | null;
}

export interface AcaoEducativa {
  id: string;
  cliente_id: string;
  titulo: string;
  tipo: TipoAcaoEducativa;
  temas: string[];
  /** áreas que a ação cobre; vazio = todas as áreas */
  areas: string[];
  publico: string | null;
  modalidade: "presencial" | "online" | "gravada" | "material" | null;
  instrutor: string | null;
  data: string | null;
  duracao_min: number | null;
  conteudo: string | null;
  material_url: string | null;
  participantes: ParticipanteAcaoEducativa[];
  /** os participantes reafirmaram o compromisso de confidencialidade */
  confidencialidade: boolean;
  situacao: SituacaoAcaoEducativa;
  eficacia_prevista: string | null;
  eficacia_em: string | null;
  eficacia_resultado: ResultadoEficacia | null;
  eficacia_metodo: string | null;
  eficacia_observacao: string | null;
  acao_ids: string[];
  criado_em: string;
  atualizado_em: string;
}

// ------------------------------------------------ cookies e consentimento (arts. 7º, I, 8º e 9º)

export type CategoriaCookie = "necessarios" | "funcionais" | "estatisticas" | "publicidade";
export type CategoriaOpcional = Exclude<CategoriaCookie, "necessarios">;

export interface CookieSite {
  nome: string;
  fornecedor: string | null;
  categoria: CategoriaCookie;
  finalidade: string | null;
  duracao: string | null;
  /** cookie de terceiro (outro domínio) */
  terceiro: boolean;
  /** país onde o fornecedor trata os dados, quando fora do Brasil */
  pais: string | null;
}

export interface BannerCookies {
  titulo: string;
  texto: string;
  posicao: "rodape" | "canto" | "centro";
  cor: string;
  /** link da política de cookies no site do cliente; vazio = a página gerada pelo sistema */
  politica_url: string | null;
}

export interface SiteCookies {
  id: string;
  cliente_id: string;
  nome: string;
  dominio: string;
  /** chave pública usada no script do banner */
  chave: string;
  ativo: boolean;
  banner: BannerCookies;
  cookies: CookieSite[];
  /** muda quando as categorias ou os cookies mudam: o visitante é consultado de novo */
  versao: number;
  assinatura: string;
  revisado_em: string | null;
  proxima_revisao: string | null;
  criado_em: string;
  atualizado_em: string;
}

export type AcaoConsentimento = "aceitar_todos" | "rejeitar" | "personalizar";

export interface ConsentimentoCookies {
  id: string;
  cliente_id: string;
  site_id: string;
  registrado_em: string;
  /** identificador aleatório gerado no navegador (pseudônimo, sem IP) */
  identificador: string;
  versao: number;
  escolhas: Record<CategoriaOpcional, boolean>;
  acao: AcaoConsentimento;
  pagina: string | null;
  navegador: string | null;
}

// ------------------------------------------------ equipe, acessos e histórico (art. 6º, X)

export type Papel = "admin" | "analista" | "leitura" | "cliente";

export interface Membro {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
  /** só para o papel "cliente": a empresa a que a pessoa tem acesso */
  cliente_id: string | null;
  ativo: boolean;
  criado_em: string;
}

export interface Convite {
  id: string;
  email: string;
  nome: string | null;
  papel: Papel;
  cliente_id: string | null;
  token: string;
  criado_em: string;
  expira_em: string;
  aceito_em: string | null;
}

export type OperacaoHistorico = "inclusao" | "alteracao" | "exclusao";

export interface RegistroHistorico {
  id: string;
  cliente_id: string | null;
  tabela: string;
  registro_id: string;
  descricao: string | null;
  operacao: OperacaoHistorico;
  campos: string[];
  usuario_nome: string | null;
  em: string;
}
