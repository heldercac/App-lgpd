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
}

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
}

export type NovoCliente = Omit<Cliente, "id" | "criado_em">;
export type NovoProcesso = Omit<Processo, "id" | "atualizado_em">;
export type NovaSolicitacao = Pick<
  Solicitacao,
  "cliente_id" | "titular_nome" | "titular_email" | "tipo" | "descricao" | "canal"
>;
export type NovoIncidente = Omit<Incidente, "id" | "situacao" | "comunicado_anpd" | "comunicado_titulares">;
export type NovaAcao = Omit<Acao, "id" | "situacao" | "criado_em">;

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
}

export type NovaAvaliacao = Pick<Avaliacao, "cliente_id" | "modelo" | "titulo" | "respondente_nome" | "respondente_email">;
