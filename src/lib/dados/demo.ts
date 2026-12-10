// Dados fictícios para o modo demonstração (sem Supabase).
// Ficam em memória no servidor e são recriados quando o processo reinicia.
import type { Acao, Avaliacao, Cliente, Incidente, Processo, Solicitacao } from "../tipos";

const dia = 86_400_000;
const agora = () => Date.now();
const haDias = (n: number) => new Date(agora() - n * dia).toISOString();
const emDias = (n: number) => new Date(agora() + n * dia).toISOString();
const dataEmDias = (n: number) => emDias(n).slice(0, 10);

export interface BaseDemo {
  clientes: Cliente[];
  processos: Processo[];
  solicitacoes: Solicitacao[];
  incidentes: Incidente[];
  acoes: Acao[];
  avaliacoes: Avaliacao[];
  protocolo: number;
}

function criarBase(): BaseDemo {
  const clientes: Cliente[] = [
    {
      id: "c1",
      razao_social: "Fundição Serra Azul Ltda.",
      nome_fantasia: "Fundição Serra Azul",
      cnpj: "12.345.678/0001-90",
      setor: "Metalurgia",
      encarregado_nome: "Mariana Couto",
      encarregado_email: "privacidade@serraazul.example",
      slug: "serra-azul",
      situacao: "implantacao",
      criado_em: haDias(64),
    },
    {
      id: "c2",
      razao_social: "Clínica Odontológica Bem Viver S/S",
      nome_fantasia: "Clínica Bem Viver",
      cnpj: "23.456.789/0001-01",
      setor: "Saúde",
      encarregado_nome: "Rafael Antunes",
      encarregado_email: "dpo@bemviver.example",
      slug: "bem-viver",
      situacao: "manutencao",
      criado_em: haDias(240),
    },
    {
      id: "c3",
      razao_social: "Rota Sul Transportes e Logística Ltda.",
      nome_fantasia: "Rota Sul",
      cnpj: "34.567.890/0001-12",
      setor: "Logística",
      encarregado_nome: "Patrícia Lemos",
      encarregado_email: "lgpd@rotasul.example",
      slug: "rota-sul",
      situacao: "implantacao",
      criado_em: haDias(21),
    },
    {
      id: "c4",
      razao_social: "Instituto Educacional Nova Geração",
      nome_fantasia: "Colégio Nova Geração",
      cnpj: "45.678.901/0001-23",
      setor: "Educação",
      encarregado_nome: null,
      encarregado_email: null,
      slug: "nova-geracao",
      situacao: "pausado",
      criado_em: haDias(410),
    },
  ];

  const p = (
    id: string,
    cliente_id: string,
    nome: string,
    area: string,
    finalidade: string,
    base_legal: string,
    categorias_titulares: string[],
    dados_pessoais: string[],
    extra: Partial<Processo> = {},
  ): Processo => ({
    id,
    cliente_id,
    nome,
    area,
    finalidade,
    base_legal,
    categorias_titulares,
    dados_pessoais,
    dados_sensiveis: false,
    compartilhamento: null,
    retencao: null,
    transferencia_internacional: false,
    risco: "medio",
    responsavel: null,
    atualizado_em: haDias(5),
    ...extra,
  });

  const processos: Processo[] = [
    p("p1", "c1", "Admissão de colaboradores", "Recursos Humanos", "Registro do empregado e obrigações trabalhistas e previdenciárias", "obrigacao_legal", ["Colaboradores", "Dependentes"], ["Nome", "CPF", "RG", "Endereço", "CTPS", "Dados bancários"], { retencao: "Prazo legal (até 30 anos para FGTS)", compartilhamento: "Contabilidade terceirizada, eSocial", responsavel: "Juliana — RH", atualizado_em: haDias(3) }),
    p("p2", "c1", "Exames ocupacionais (ASO)", "Segurança do Trabalho", "Atendimento à NR-7 (PCMSO)", "tutela_saude", ["Colaboradores"], ["Nome", "CPF", "Resultado de exames", "Restrições médicas"], { dados_sensiveis: true, risco: "alto", retencao: "20 anos após desligamento", compartilhamento: "Clínica de medicina do trabalho", responsavel: "Técnico de segurança", atualizado_em: haDias(12) }),
    p("p3", "c1", "Controle de acesso à portaria", "Portaria", "Segurança patrimonial e controle de visitantes", "legitimo_interesse", ["Visitantes", "Prestadores de serviço"], ["Nome", "Documento", "Placa do veículo", "Imagem (CFTV)"], { retencao: "90 dias", risco: "medio", responsavel: "Supervisor de portaria" }),
    p("p4", "c1", "Cadastro de clientes para faturamento", "Comercial", "Emissão de pedidos, notas fiscais e cobrança", "contrato", ["Clientes"], ["Nome do contato", "E-mail", "Telefone"], { risco: "baixo", compartilhamento: "ERP em nuvem", transferencia_internacional: true, responsavel: "Coordenação comercial" }),
    p("p5", "c1", "Recrutamento e seleção", "Recursos Humanos", "Avaliação de candidatos para vagas abertas", "legitimo_interesse", ["Candidatos"], ["Nome", "Currículo", "Telefone", "E-mail"], { risco: "medio", retencao: "Não definido", responsavel: "Juliana — RH", atualizado_em: haDias(30) }),
    p("p6", "c2", "Prontuário odontológico", "Clínico", "Registro do atendimento e histórico clínico do paciente", "tutela_saude", ["Clientes"], ["Nome", "CPF", "Data de nascimento", "Histórico clínico", "Imagens radiográficas"], { dados_sensiveis: true, risco: "alto", retencao: "20 anos (CFO)", responsavel: "Direção clínica" }),
    p("p7", "c2", "Agendamento por WhatsApp", "Recepção", "Marcação e confirmação de consultas", "contrato", ["Clientes"], ["Nome", "Telefone"], { risco: "medio", transferencia_internacional: true, compartilhamento: "Plataforma de mensagens", responsavel: "Recepção" }),
    p("p8", "c3", "Rastreamento de motoristas", "Operações", "Monitoramento de rotas e segurança da carga", "legitimo_interesse", ["Colaboradores"], ["Nome", "Localização em tempo real", "Telemetria do veículo"], { risco: "alto", compartilhamento: "Gerenciadora de risco", responsavel: "Gerência de operações" }),
  ];

  const s = (
    id: string,
    cliente_id: string,
    protocolo: string,
    titular_nome: string,
    tipo: string,
    recebidaHaDias: number,
    situacao: Solicitacao["situacao"],
    extra: Partial<Solicitacao> = {},
  ): Solicitacao => ({
    id,
    cliente_id,
    protocolo,
    titular_nome,
    titular_email: titular_nome.split(" ")[0].toLowerCase() + "@email.example",
    tipo,
    descricao: null,
    situacao,
    canal: "portal",
    recebida_em: haDias(recebidaHaDias),
    prazo_em: emDias(15 - recebidaHaDias),
    respondida_em: null,
    resposta: null,
    ...extra,
  });

  const solicitacoes: Solicitacao[] = [
    s("s1", "c1", "2026-00041", "Carlos Eduardo Brito", "Acesso aos dados", 13, "em_analise", { descricao: "Ex-colaborador pede cópia de todos os dados mantidos pela empresa." }),
    s("s2", "c1", "2026-00043", "Ana Paula Ferreira", "Eliminação de dados tratados com consentimento", 4, "recebida", { descricao: "Candidata pede exclusão do currículo enviado em 2025." }),
    s("s3", "c2", "2026-00038", "Roberto Siqueira", "Correção de dados", 17, "em_analise", { descricao: "Endereço e telefone desatualizados no cadastro." }),
    s("s4", "c2", "2026-00036", "Fernanda Lopes", "Portabilidade", 25, "respondida", { respondida_em: haDias(14), resposta: "Arquivo enviado por e-mail com senha." }),
    s("s5", "c3", "2026-00044", "Marcos Vinícius Rocha", "Informação sobre compartilhamento", 1, "recebida", { canal: "e-mail" }),
    s("s6", "c2", "2026-00042", "Luciana Prado", "Revogação do consentimento", 7, "recebida", { canal: "presencial" }),
  ];

  const incidentes: Incidente[] = [
    {
      id: "i1",
      cliente_id: "c2",
      titulo: "E-mail com lista de pacientes enviado ao destinatário errado",
      descricao: "Planilha de agendamentos da semana encaminhada a um fornecedor por engano.",
      detectado_em: haDias(1),
      gravidade: "alta",
      titulares_afetados: 86,
      dados_afetados: "Nome, telefone, procedimento agendado",
      situacao: "em_tratamento",
      comunicado_anpd: false,
      comunicado_titulares: false,
    },
    {
      id: "i2",
      cliente_id: "c1",
      titulo: "Notebook do RH furtado em viagem",
      descricao: "Equipamento com disco criptografado. Senha não estava anotada.",
      detectado_em: haDias(48),
      gravidade: "baixa",
      titulares_afetados: null,
      dados_afetados: "Arquivos de RH (disco criptografado)",
      situacao: "encerrado",
      comunicado_anpd: false,
      comunicado_titulares: false,
    },
  ];

  const a = (
    id: string,
    cliente_id: string,
    titulo: string,
    area: string,
    prioridade: Acao["prioridade"],
    prazoEmDias: number,
    situacao: Acao["situacao"],
    responsavel: string,
  ): Acao => ({ id, cliente_id, titulo, area, prioridade, prazo: dataEmDias(prazoEmDias), situacao, responsavel, criado_em: haDias(20) });

  const acoes: Acao[] = [
    a("a1", "c1", "Nomear encarregado e publicar o canal de contato no site", "Governança", "alta", -3, "concluida", "Diretoria"),
    a("a2", "c1", "Definir prazo de retenção de currículos", "Recursos Humanos", "media", 6, "em_andamento", "Juliana — RH"),
    a("a3", "c1", "Revisar contrato com a clínica de medicina do trabalho", "Jurídico", "alta", 2, "a_fazer", "Consultoria"),
    a("a4", "c1", "Instalar avisos de CFTV na portaria", "Portaria", "baixa", 14, "a_fazer", "Supervisor de portaria"),
    a("a5", "c1", "Treinamento de LGPD para líderes de produção", "Treinamento", "media", -1, "em_andamento", "Consultoria"),
    a("a6", "c2", "Política de backup e restauração dos prontuários", "TI", "alta", 10, "em_andamento", "Fornecedor de TI"),
    a("a7", "c2", "Termo de consentimento para uso de imagens em redes sociais", "Marketing", "media", 20, "a_fazer", "Consultoria"),
    a("a8", "c3", "Comunicar motoristas sobre o rastreamento (aviso de privacidade)", "Operações", "alta", 5, "a_fazer", "Gerência de operações"),
    a("a9", "c3", "Levantar processos das filiais", "Governança", "media", 12, "a_fazer", "Consultoria"),
  ];

  // Diagnóstico já respondido pela Fundição, para a tela de resultado ter conteúdo
  const r = (valor: "sim" | "parcial" | "nao" | "na", obs?: string) => ({ valor, obs });
  const avaliacoes: Avaliacao[] = [
    {
      id: "d1",
      cliente_id: "c1",
      modelo: "diagnostico-situacional",
      titulo: "Diagnóstico inicial",
      respondente_nome: "Mariana Couto",
      respondente_email: "privacidade@serraazul.example",
      token: "demo-serra-azul-inicial",
      situacao: "respondida",
      respostas: {
        "gov-1": r("sim"), "gov-2": r("nao"), "gov-3": r("nao"), "gov-4": r("parcial", "Só RH e TI têm responsável."),
        "map-1": r("parcial", "Começamos pelo RH."), "map-2": r("nao"), "map-3": r("parcial"), "map-4": r("nao"),
        "tit-1": r("nao"), "tit-2": r("nao"), "tit-3": r("nao"), "tit-4": r("nao"),
        "ter-1": r("parcial"), "ter-2": r("nao"), "ter-3": r("nao"), "ter-4": r("sim", "ERP em nuvem nos EUA."),
        "seg-1": r("sim"), "seg-2": r("parcial", "Só no e-mail da diretoria."), "seg-3": r("sim"), "seg-4": r("nao"), "seg-5": r("parcial"),
        "inc-1": r("nao"), "inc-2": r("sim"), "inc-3": r("nao"),
        "pes-1": r("nao"), "pes-2": r("sim"), "pes-3": r("parcial"),
        "sen-1": r("parcial"), "sen-2": r("na"), "sen-3": r("nao"), "sen-4": r("nao"),
      },
      nota: null,
      plano_gerado: false,
      criado_em: haDias(60),
      respondida_em: haDias(55),
    },
    {
      id: "d2",
      cliente_id: "c3",
      modelo: "diagnostico-situacional",
      titulo: "Diagnóstico inicial",
      respondente_nome: "Patrícia Lemos",
      respondente_email: "lgpd@rotasul.example",
      token: "demo-rota-sul-inicial",
      situacao: "aberta",
      respostas: { "gov-1": r("sim"), "gov-2": r("sim"), "map-1": r("nao") },
      nota: null,
      plano_gerado: false,
      criado_em: haDias(3),
      respondida_em: null,
    },
  ];

  return { clientes, processos, solicitacoes, incidentes, acoes, avaliacoes, protocolo: 45 };
}

const g = globalThis as unknown as { __baseDemo?: BaseDemo };

export function baseDemo(): BaseDemo {
  if (!g.__baseDemo) g.__baseDemo = criarBase();
  return g.__baseDemo;
}
