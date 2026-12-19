// Modelos de questionário. O conteúdo fica no código (versionado com o sistema);
// o banco guarda só as respostas, ligadas ao id de cada pergunta.
// Para criar um novo modelo (fornecedores, setores, LIA...), basta acrescentar aqui.

export type ValorResposta = "sim" | "parcial" | "nao" | "na";

export interface Pergunta {
  id: string;
  texto: string;
  ajuda?: string;
  fundamento: string;
  /** 1 = boa prática, 2 = importante, 3 = obrigação legal direta */
  peso: 1 | 2 | 3;
  /** Ação sugerida quando a resposta não é "sim". Vira item do plano de ação. */
  acao: string;
}

export interface Area {
  id: string;
  nome: string;
  perguntas: Pergunta[];
}

export interface ModeloQuestionario {
  id: string;
  nome: string;
  descricao: string;
  /** Área do plano de ação para onde vão as ações geradas */
  areaPlano: string;
  /** Texto de orientação mostrado a quem responde pelo link */
  orientacao?: string;
  /** Avaliação de operador: aparece na ficha do operador, não em Diagnósticos */
  deOperador?: boolean;
  areas: Area[];
}

const diagnosticoSituacional: ModeloQuestionario = {
  id: "diagnostico-situacional",
  nome: "Diagnóstico situacional",
  descricao: "Retrato da maturidade da empresa em relação à LGPD. Indicado no início do projeto e a cada 12 meses.",
  areaPlano: "Diagnóstico",
  areas: [
    {
      id: "governanca",
      nome: "Governança",
      perguntas: [
        { id: "gov-1", texto: "A empresa nomeou formalmente o encarregado pelo tratamento de dados pessoais?", fundamento: "Art. 41", peso: 3, acao: "Nomear o encarregado por documento formal da diretoria." },
        { id: "gov-2", texto: "A identidade e o contato do encarregado estão publicados no site?", fundamento: "Art. 41, § 1º", peso: 3, acao: "Publicar nome e e-mail do encarregado no site, de forma clara." },
        { id: "gov-3", texto: "Existe uma política interna de privacidade aprovada pela direção?", fundamento: "Art. 50", peso: 2, acao: "Redigir e aprovar a política interna de proteção de dados." },
        { id: "gov-4", texto: "Há responsáveis definidos pela privacidade em cada área?", ajuda: "Pontos focais que respondem pelo tratamento de dados no dia a dia da área.", fundamento: "Art. 50, § 2º", peso: 1, acao: "Indicar um ponto focal de privacidade em cada área." },
      ],
    },
    {
      id: "mapeamento",
      nome: "Registro das operações de tratamento",
      perguntas: [
        { id: "map-1", texto: "Existe registro das operações de tratamento de dados pessoais?", fundamento: "Art. 37", peso: 3, acao: "Fazer o registro das operações de tratamento por área." },
        { id: "map-2", texto: "O registro das operações foi revisado nos últimos 12 meses?", fundamento: "Art. 37", peso: 2, acao: "Revisar o registro das operações e definir revisão anual." },
        { id: "map-3", texto: "Cada operação de tratamento tem a base legal definida e justificada?", fundamento: "Arts. 7º e 11", peso: 3, acao: "Definir e registrar a base legal de cada operação de tratamento." },
        { id: "map-4", texto: "Os prazos de conservação e de eliminação dos dados estão definidos?", fundamento: "Arts. 15 e 16", peso: 2, acao: "Criar a tabela de temporalidade com prazos de guarda e descarte." },
      ],
    },
    {
      id: "titulares",
      nome: "Transparência e titulares",
      perguntas: [
        { id: "tit-1", texto: "O site tem um aviso de privacidade atualizado?", fundamento: "Art. 9º", peso: 3, acao: "Publicar aviso de privacidade no site com finalidades, bases legais e direitos." },
        { id: "tit-2", texto: "Existe um procedimento para responder aos titulares em até 15 dias?", fundamento: "Arts. 18 e 19", peso: 3, acao: "Definir o fluxo de atendimento ao titular e o canal de recebimento." },
        { id: "tit-3", texto: "Os requerimentos de titulares são registrados com data e resposta?", fundamento: "Art. 37", peso: 2, acao: "Registrar todos os requerimentos de titulares com protocolo." },
        { id: "tit-4", texto: "O site permite recusar cookies não essenciais?", fundamento: "Arts. 7º, I, e 8º", peso: 2, acao: "Instalar banner de cookies com opção de aceitar e recusar." },
      ],
    },
    {
      id: "terceiros",
      nome: "Operadores e terceiros",
      perguntas: [
        { id: "ter-1", texto: "A empresa sabe quais operadores (fornecedores) tratam dados pessoais em seu nome?", fundamento: "Art. 39", peso: 2, acao: "Listar os operadores que tratam dados pessoais em nome da empresa." },
        { id: "ter-2", texto: "Os contratos com esses operadores têm cláusulas de proteção de dados?", fundamento: "Arts. 39 e 42", peso: 3, acao: "Incluir aditivo de proteção de dados nos contratos com operadores." },
        { id: "ter-3", texto: "Os operadores críticos passam por avaliação de segurança?", fundamento: "Art. 46", peso: 1, acao: "Aplicar questionário de segurança aos operadores críticos." },
        { id: "ter-4", texto: "As transferências internacionais de dados estão identificadas?", ajuda: "Inclui serviços em nuvem hospedados no exterior.", fundamento: "Art. 33", peso: 2, acao: "Identificar transferências internacionais e o mecanismo que as autoriza." },
      ],
    },
    {
      id: "seguranca",
      nome: "Segurança da informação",
      perguntas: [
        { id: "seg-1", texto: "O acesso aos sistemas é dado por perfil, conforme a função?", fundamento: "Art. 46", peso: 3, acao: "Revisar perfis de acesso e remover acessos desnecessários." },
        { id: "seg-2", texto: "Contas de e-mail e sistemas críticos usam autenticação em dois fatores?", fundamento: "Art. 46", peso: 2, acao: "Ativar autenticação em dois fatores no e-mail e nos sistemas críticos." },
        { id: "seg-3", texto: "Há cópias de segurança (backup) com restauração testada?", fundamento: "Art. 46", peso: 2, acao: "Definir rotina de backup e testar a restauração periodicamente." },
        { id: "seg-4", texto: "Notebooks e celulares corporativos são criptografados?", fundamento: "Art. 46", peso: 2, acao: "Ativar criptografia de disco em notebooks e celulares corporativos." },
        { id: "seg-5", texto: "Documentos em papel com dados pessoais são guardados e descartados com segurança?", fundamento: "Art. 46", peso: 1, acao: "Definir guarda em local fechado e descarte por fragmentação." },
      ],
    },
    {
      id: "incidentes",
      nome: "Incidentes",
      perguntas: [
        { id: "inc-1", texto: "Existe um procedimento escrito de resposta a incidentes?", fundamento: "Art. 48", peso: 3, acao: "Escrever o plano de resposta a incidentes com papéis e prazos." },
        { id: "inc-2", texto: "Os incidentes são registrados, mesmo os que não são comunicados?", fundamento: "Res. CD/ANPD nº 15/2024, art. 10", peso: 2, acao: "Manter registro de todos os incidentes por pelo menos 5 anos." },
        { id: "inc-3", texto: "A equipe sabe que a comunicação à ANPD deve ocorrer em 3 dias úteis?", fundamento: "Res. CD/ANPD nº 15/2024, art. 6º", peso: 2, acao: "Treinar os responsáveis no fluxo de comunicação à ANPD." },
      ],
    },
    {
      id: "pessoas",
      nome: "Pessoas e cultura",
      perguntas: [
        { id: "pes-1", texto: "Os colaboradores recebem treinamento sobre LGPD ao menos uma vez por ano?", fundamento: "Art. 50, § 2º, I, g", peso: 2, acao: "Criar calendário anual de treinamento em proteção de dados." },
        { id: "pes-2", texto: "Os colaboradores assinam termo de confidencialidade?", fundamento: "Art. 46", peso: 2, acao: "Incluir termo de confidencialidade na admissão." },
        { id: "pes-3", texto: "Os acessos são retirados no mesmo dia do desligamento?", fundamento: "Art. 46", peso: 2, acao: "Incluir a revogação de acessos no checklist de desligamento." },
      ],
    },
    {
      id: "sensiveis",
      nome: "Dados sensíveis e avaliações de impacto",
      perguntas: [
        { id: "sen-1", texto: "As operações com dado pessoal sensível (saúde, biometria etc.) estão identificadas?", fundamento: "Arts. 5º, II, e 11", peso: 3, acao: "Marcar no registro das operações as operações com dados sensíveis e revisar suas bases legais." },
        { id: "sen-2", texto: "Dados de crianças e adolescentes são tratados com as cautelas do art. 14?", fundamento: "Art. 14", peso: 2, acao: "Revisar os tratamentos de dados de menores e obter consentimento dos responsáveis quando exigido." },
        { id: "sen-3", texto: "Há relatório de impacto (RIPD) para os tratamentos de alto risco?", fundamento: "Art. 38", peso: 2, acao: "Elaborar RIPD para os tratamentos classificados como alto risco." },
        { id: "sen-4", texto: "O uso do legítimo interesse está documentado com teste de balanceamento?", fundamento: "Art. 10", peso: 2, acao: "Documentar teste de legítimo interesse (LIA) para cada processo com essa base." },
      ],
    },
  ],
};

// Avaliação do operador (arts. 39, 42 e 46). Respondida pelo próprio operador, pelo link,
// ou pela consultoria com base nos documentos que ele apresentar.
const avaliacaoOperador: ModeloQuestionario = {
  id: "avaliacao-operador",
  nome: "Avaliação de operador",
  descricao: "Verifica se o operador oferece garantias suficientes de proteção de dados antes de contratar e periodicamente.",
  areaPlano: "Operadores",
  deOperador: true,
  orientacao:
    "Este questionário foi enviado por um cliente que compartilha dados pessoais com a sua empresa. Responda com base na situação atual, não no que está planejado. Use “Em parte” quando a prática existe mas não está formalizada ou não cobre todos os casos, e registre na observação documentos ou certificações que comprovem a resposta.",
  areas: [
    {
      id: "op-governanca",
      nome: "Governança",
      perguntas: [
        { id: "opg-1", texto: "A empresa nomeou um encarregado pelo tratamento de dados pessoais, com contato publicado?", fundamento: "Art. 41", peso: 2, acao: "Solicitar ao operador a indicação do encarregado e o canal de contato." },
        { id: "opg-2", texto: "Existe política interna de proteção de dados aprovada pela direção?", fundamento: "Art. 50", peso: 2, acao: "Solicitar ao operador a política interna de proteção de dados." },
        { id: "opg-3", texto: "Os colaboradores que acessam dados pessoais recebem treinamento periódico e assinam compromisso de confidencialidade?", fundamento: "Arts. 46 e 50", peso: 2, acao: "Exigir do operador evidência de treinamento e termo de confidencialidade dos colaboradores." },
        { id: "opg-4", texto: "A empresa mantém registro das operações de tratamento que realiza para os clientes?", fundamento: "Art. 37", peso: 3, acao: "Exigir do operador o registro das operações de tratamento realizadas em nome do cliente." },
      ],
    },
    {
      id: "op-instrucoes",
      nome: "Tratamento conforme as instruções",
      perguntas: [
        { id: "opi-1", texto: "Os dados recebidos são usados apenas para executar o contrato, sem uso para finalidades próprias?", fundamento: "Art. 39", peso: 3, acao: "Incluir no contrato a proibição de uso dos dados para finalidade própria do operador." },
        { id: "opi-2", texto: "A empresa só contrata suboperadores com autorização prévia do cliente e impõe a eles as mesmas obrigações?", fundamento: "Arts. 39 e 42", peso: 2, acao: "Exigir do operador a lista de suboperadores e a regra de autorização prévia." },
        { id: "opi-3", texto: "A empresa informa se os dados são tratados ou armazenados fora do Brasil, e onde?", ajuda: "Inclui serviços de nuvem hospedados no exterior.", fundamento: "Art. 33", peso: 2, acao: "Levantar com o operador os países de armazenamento e o mecanismo de transferência internacional." },
        { id: "opi-4", texto: "Ao fim do contrato, os dados são devolvidos ou eliminados, com confirmação por escrito?", fundamento: "Arts. 15 e 16", peso: 2, acao: "Incluir no contrato a devolução ou eliminação dos dados ao término, com declaração do operador." },
      ],
    },
    {
      id: "op-seguranca",
      nome: "Segurança da informação",
      perguntas: [
        { id: "ops-1", texto: "O acesso aos dados é dado por perfil, conforme a função, e revisado periodicamente?", fundamento: "Art. 46", peso: 3, acao: "Solicitar ao operador a política de controle de acesso e a última revisão de perfis." },
        { id: "ops-2", texto: "Sistemas e e-mail usam autenticação em dois fatores?", fundamento: "Art. 46", peso: 2, acao: "Exigir autenticação em dois fatores nos sistemas que tratam dados do cliente." },
        { id: "ops-3", texto: "Os dados são criptografados no armazenamento e na transmissão?", fundamento: "Art. 46", peso: 2, acao: "Exigir criptografia em repouso e em trânsito para os dados do cliente." },
        { id: "ops-4", texto: "Há cópias de segurança com restauração testada?", fundamento: "Art. 46", peso: 2, acao: "Solicitar ao operador evidência de backup e do último teste de restauração." },
        { id: "ops-5", texto: "Os acessos aos dados ficam registrados (logs) e são guardados por tempo definido?", fundamento: "Arts. 37 e 46", peso: 1, acao: "Solicitar ao operador a política de registro e guarda de logs de acesso." },
        { id: "ops-6", texto: "A empresa possui certificação ou relatório de auditoria independente de segurança?", ajuda: "Ex.: ISO 27001, ISO 27701, SOC 2. Informe na observação.", fundamento: "Arts. 46 e 50", peso: 1, acao: "Solicitar certificação ou relatório de auditoria; na falta, avaliar auditoria pelo cliente." },
      ],
    },
    {
      id: "op-incidentes",
      nome: "Incidentes de segurança",
      perguntas: [
        { id: "opn-1", texto: "Existe procedimento escrito de resposta a incidentes de segurança?", fundamento: "Arts. 46 e 48", peso: 2, acao: "Solicitar ao operador o procedimento de resposta a incidentes." },
        { id: "opn-2", texto: "A empresa comunica ao cliente, em prazo definido em contrato, qualquer incidente com os dados dele?", ajuda: "O cliente, como controlador, tem 3 dias úteis para comunicar à ANPD.", fundamento: "Art. 48; Res. CD/ANPD nº 15/2024", peso: 3, acao: "Fixar em contrato prazo curto para o operador comunicar incidentes ao cliente." },
      ],
    },
    {
      id: "op-titulares",
      nome: "Direitos dos titulares",
      perguntas: [
        { id: "opt-1", texto: "A empresa encaminha ao cliente os requerimentos de titulares que receber e apoia a resposta?", fundamento: "Arts. 18 e 39", peso: 2, acao: "Incluir em contrato o dever do operador de encaminhar requerimentos e apoiar a resposta." },
        { id: "opt-2", texto: "É possível localizar, corrigir e eliminar os dados de um titular específico quando o cliente pedir?", fundamento: "Art. 18", peso: 2, acao: "Confirmar com o operador como atende correção e eliminação de dados de um titular." },
      ],
    },
  ],
};

export const MODELOS: ModeloQuestionario[] = [diagnosticoSituacional, avaliacaoOperador];

export function obterModelo(id: string) {
  return MODELOS.find((m) => m.id === id);
}

export const ROTULO_RESPOSTA: Record<ValorResposta, string> = {
  sim: "Sim",
  parcial: "Em parte",
  nao: "Não",
  na: "Não se aplica",
};

export type Respostas = Record<string, { valor: ValorResposta; obs?: string }>;

const PONTOS: Record<Exclude<ValorResposta, "na">, number> = { sim: 1, parcial: 0.5, nao: 0 };

/** Nota de 0 a 100, ponderada pelo peso. "Não se aplica" e perguntas sem resposta ficam fora. */
function nota(perguntas: Pergunta[], respostas: Respostas) {
  let obtido = 0;
  let possivel = 0;
  for (const p of perguntas) {
    const r = respostas[p.id]?.valor;
    if (!r || r === "na") continue;
    obtido += PONTOS[r] * p.peso;
    possivel += p.peso;
  }
  return possivel ? Math.round((obtido / possivel) * 100) : null;
}

export interface Lacuna {
  pergunta: Pergunta;
  area: Area;
  valor: ValorResposta;
  obs?: string;
}

export function calcularResultado(modelo: ModeloQuestionario, respostas: Respostas) {
  const todas = modelo.areas.flatMap((a) => a.perguntas);
  const respondidas = todas.filter((p) => respostas[p.id]).length;
  const lacunas: Lacuna[] = modelo.areas
    .flatMap((area) =>
      area.perguntas
        .filter((p) => respostas[p.id]?.valor === "nao" || respostas[p.id]?.valor === "parcial")
        .map((pergunta) => ({ pergunta, area, valor: respostas[pergunta.id].valor, obs: respostas[pergunta.id].obs })),
    )
    // Primeiro o que é obrigação legal e está totalmente ausente
    .sort((a, b) => b.pergunta.peso - a.pergunta.peso || (a.valor === "nao" ? -1 : 1) - (b.valor === "nao" ? -1 : 1));

  return {
    geral: nota(todas, respostas),
    porArea: modelo.areas.map((a) => ({ area: a, nota: nota(a.perguntas, respostas) })),
    respondidas,
    total: todas.length,
    lacunas,
  };
}

export function faixaMaturidade(n: number | null) {
  if (n === null) return { rotulo: "Sem respostas", tom: "neutro" as const };
  if (n < 40) return { rotulo: "Inicial", tom: "perigo" as const };
  if (n < 70) return { rotulo: "Em desenvolvimento", tom: "alerta" as const };
  if (n < 90) return { rotulo: "Estruturado", tom: "info" as const };
  return { rotulo: "Avançado", tom: "ok" as const };
}

/** Resultado da avaliação de operador a partir da nota. */
export function resultadoOperador(n: number | null) {
  if (n === null) return null;
  if (n >= 80) return { rotulo: "Aprovado", tom: "ok" as const };
  if (n >= 60) return { rotulo: "Aprovado com ressalvas", tom: "alerta" as const };
  return { rotulo: "Reprovado", tom: "perigo" as const };
}
