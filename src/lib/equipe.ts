// Perfis de acesso da consultoria e do cliente, e os rótulos do histórico de alterações.
import type { OperacaoHistorico, Papel } from "./tipos";

type Tom = "neutro" | "perigo" | "alerta" | "ok" | "info";

export const PAPEIS: Record<Papel, { rotulo: string; descricao: string; tom: Tom }> = {
  admin: { rotulo: "Administrador", descricao: "Todos os clientes, com edição, e gestão da equipe e dos convites.", tom: "info" },
  analista: { rotulo: "Analista", descricao: "Todos os clientes da consultoria, com edição.", tom: "ok" },
  leitura: { rotulo: "Somente leitura", descricao: "Todos os clientes, sem alterar nada. Para auditoria ou acompanhamento.", tom: "neutro" },
  cliente: { rotulo: "Cliente", descricao: "Só a própria empresa: painel, registros, documentos e relatórios, sem alterar.", tom: "alerta" },
};

export const podeEditar = (p: Papel | undefined) => p === "admin" || p === "analista";
export const ehEquipe = (p: Papel | undefined) => p !== undefined && p !== "cliente";

export const DIAS_CONVITE = 14;

export const OPERACOES: Record<OperacaoHistorico, { rotulo: string; tom: Tom }> = {
  inclusao: { rotulo: "Incluiu", tom: "ok" },
  alteracao: { rotulo: "Alterou", tom: "info" },
  exclusao: { rotulo: "Excluiu", tom: "perigo" },
};

/** Nome de cada tabela no histórico e a rota da ficha (relativa a /c/<cliente>/). */
export const TABELAS_HISTORICO: Record<string, { rotulo: string; rota?: (id: string) => string }> = {
  clientes: { rotulo: "Cadastro do cliente" },
  processos: { rotulo: "Operação de tratamento", rota: (id) => `inventario/${id}` },
  solicitacoes: { rotulo: "Requerimento de titular", rota: (id) => `titulares/${id}` },
  incidentes: { rotulo: "Incidente ou não conformidade", rota: (id) => `incidentes/${id}` },
  acoes: { rotulo: "Plano de ação", rota: () => "plano" },
  avaliacoes: { rotulo: "Diagnóstico ou questionário", rota: (id) => `diagnosticos/${id}` },
  sistemas: { rotulo: "Sistema", rota: (id) => `inventario/sistemas/${id}` },
  fornecedores: { rotulo: "Operador ou controlador", rota: (id) => `inventario/fornecedores/${id}` },
  compartilhamentos: { rotulo: "Uso compartilhado", rota: (id) => `inventario/compartilhamentos/${id}` },
  documentos: { rotulo: "Documento", rota: (id) => `documentos/${id}` },
  riscos: { rotulo: "Tratamento de risco", rota: () => "riscos" },
  relatorios_mensais: { rotulo: "Relatório do encarregado", rota: () => "relatorio" },
  revisoes_riscos: { rotulo: "Revisão do mapa de riscos", rota: () => "riscos/revisoes" },
  relatorios_impacto: { rotulo: "Relatório de impacto", rota: (id) => `impacto/${id}` },
  avaliacoes_legitimo_interesse: { rotulo: "Legítimo interesse", rota: (id) => `legitimo-interesse/${id}` },
  transferencias_internacionais: { rotulo: "Transferência internacional", rota: (id) => `transferencias/${id}` },
  acoes_educativas: { rotulo: "Ação educativa", rota: (id) => `acoes-educativas/${id}` },
  sites_cookies: { rotulo: "Site com banner de cookies", rota: (id) => `cookies/${id}` },
};

/** Nomes de campo legíveis para o histórico (os demais aparecem como estão, com espaços). */
export const rotuloCampo = (c: string) =>
  ({ base_legal: "hipótese legal", dados_sensiveis: "dados sensíveis", proxima_revisao: "próxima revisão", situacao: "situação", conteudo: "conteúdo", responsavel: "responsável", retencao: "retenção", versao: "versão", descricao: "descrição", observacoes: "observações", conclusao: "conclusão", proxima_edicao: "próxima edição", eficacia: "eficácia" })[c] ??
  c.replace(/_/g, " ");
