// Dados fictícios para o modo demonstração (sem Supabase).
// Ficam em memória no servidor e são recriados quando o processo reinicia.
import type { Acao, Avaliacao, Cliente, Compartilhamento, Documento, Fornecedor, Incidente, Processo, Sistema, Solicitacao, TratamentoRisco, RelatorioMensal, RevisaoRiscos, RiscoRetratado, RelatorioImpacto, AvaliacaoLegitimoInteresse, TransferenciaInternacional, AcaoEducativa, SiteCookies, ConsentimentoCookies, CategoriaOpcional, AcaoConsentimento, Membro, Convite, RegistroHistorico } from "../tipos";
import { assinaturaCookies, bannerPadrao, completar } from "../cookies";
import { pautaSugerida } from "../acoes-educativas";
import { respostasIniciais, textoLegitimo } from "../legitimo-interesse";
import { rascunhoInicial } from "../impacto";
import { modeloDocumento } from "../documentos/modelos";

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
  sistemas: Sistema[];
  fornecedores: Fornecedor[];
  compartilhamentos: Compartilhamento[];
  documentos: Documento[];
  riscos: TratamentoRisco[];
  relatorios_mensais: RelatorioMensal[];
  revisoes_riscos: RevisaoRiscos[];
  relatorios_impacto: RelatorioImpacto[];
  avaliacoes_legitimo_interesse: AvaliacaoLegitimoInteresse[];
  transferencias_internacionais: TransferenciaInternacional[];
  acoes_educativas: AcaoEducativa[];
  sites_cookies: SiteCookies[];
  consentimentos_cookies: ConsentimentoCookies[];
  membros: Membro[];
  convites: Convite[];
  historico: RegistroHistorico[];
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
    p("p1", "c1", "Admissão de colaboradores", "Recursos Humanos", "Registro do empregado e obrigações trabalhistas e previdenciárias", "obrigacao_legal", ["Colaboradores", "Dependentes"], ["Nome", "CPF", "RG", "Endereço", "CTPS", "Dados bancários"], { tratamentos: ["Coleta", "Armazenamento", "Transmissão"], frequencia: "Mensal", meio: "Eletrônico e papel", papel: "Controlador", volume: "101 a 250", retencao: "Prazo legal (até 30 anos para FGTS)", compartilhamento: "Contabilidade terceirizada, eSocial", responsavel: "Juliana — RH", atualizado_em: haDias(3) }),
    p("p2", "c1", "Exames ocupacionais (ASO)", "Segurança do Trabalho", "Atendimento à NR-7 (PCMSO)", "art11_tutela_saude", ["Colaboradores"], ["Nome", "CPF", "Resultado de exames", "Restrições médicas"], { tratamentos: ["Coleta", "Arquivamento", "Acesso"], frequencia: "Sob demanda", meio: "Papel", papel: "Controlador", volume: "101 a 250", dados_sensiveis: true, risco: "alto", impacto: 5, probabilidade: 3, risco_descricao: "ASO arquivado em pasta física sem controle de acesso", acao_controle: "Guardar ASOs em armário com chave", acao_responsavel: "Técnico de segurança", retencao: "20 anos após desligamento", compartilhamento: "Clínica de medicina do trabalho", responsavel: "Técnico de segurança", atualizado_em: haDias(12) }),
    p("p3", "c1", "Controle de acesso à portaria", "Portaria", "Segurança patrimonial e controle de visitantes", "legitimo_interesse", ["Visitantes", "Prestadores de serviço"], ["Nome", "Documento", "Placa do veículo", "Imagem (CFTV)"], { tratamentos: ["Coleta", "Armazenamento", "Eliminação"], frequencia: "Diária", meio: "Eletrônico", papel: "Controlador", volume: "1.001 a 20.000", retencao: "90 dias", risco: "medio", responsavel: "Supervisor de portaria" }),
    p("p4", "c1", "Cadastro de clientes para faturamento", "Comercial", "Emissão de pedidos, notas fiscais e cobrança", "contrato", ["Clientes"], ["Nome do contato", "E-mail", "Telefone"], { tratamentos: ["Coleta", "Utilização", "Armazenamento"], frequencia: "Diária", meio: "Eletrônico", papel: "Controlador", volume: "251 a 1.000", risco: "baixo", compartilhamento: "ERP em nuvem", transferencia_internacional: true, responsavel: "Coordenação comercial" }),
    p("p5", "c1", "Recrutamento e seleção", "Recursos Humanos", "Avaliação de candidatos para vagas abertas", "legitimo_interesse", ["Candidatos"], ["Nome", "Currículo", "Telefone", "E-mail"], { tratamentos: ["Recepção", "Avaliação ou controle", "Eliminação"], frequencia: "Sob demanda", meio: "Eletrônico", papel: "Controlador", risco: "medio", retencao: "Não definido", responsavel: "Juliana — RH", atualizado_em: haDias(30) }),
    p("p6", "c2", "Prontuário odontológico", "Clínico", "Registro do atendimento e histórico clínico do paciente", "art11_tutela_saude", ["Clientes"], ["Nome", "CPF", "Data de nascimento", "Histórico clínico", "Imagens radiográficas"], { tratamentos: ["Coleta", "Arquivamento"], frequencia: "Diária", meio: "Eletrônico e papel", papel: "Controlador", volume: "1.001 a 20.000", dados_sensiveis: true, risco: "alto", retencao: "20 anos (CFO)", responsavel: "Direção clínica" }),
    p("p7", "c2", "Agendamento por WhatsApp", "Recepção", "Marcação e confirmação de consultas", "contrato", ["Clientes"], ["Nome", "Telefone"], { tratamentos: ["Coleta", "Comunicação"], frequencia: "Diária", meio: "Eletrônico", papel: "Controlador", volume: "1.001 a 20.000", risco: "medio", transferencia_internacional: true, compartilhamento: "Plataforma de mensagens", responsavel: "Recepção" }),
    p("p8", "c3", "Rastreamento de motoristas", "Operações", "Monitoramento de rotas e segurança da carga", "legitimo_interesse", ["Colaboradores"], ["Nome", "Localização em tempo real", "Telemetria do veículo"], { tratamentos: ["Coleta", "Processamento", "Transmissão"], frequencia: "Horária", meio: "Eletrônico", papel: "Controlador", volume: "21 a 100", risco: "alto", compartilhamento: "Gerenciadora de risco", responsavel: "Gerência de operações", atualizado_em: haDias(390) }),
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

  const fase = (concluidaHaDias: number | null, respostas: Record<string, string | boolean | string[]>) => ({
    respostas,
    concluida_em: concluidaHaDias === null ? null : haDias(concluidaHaDias),
    concluida_por: concluidaHaDias === null ? null : "Consultor (demonstração)",
  });

  const incidentes: Incidente[] = [
    {
      id: "i1",
      cliente_id: "c2",
      tipo: "incidente",
      titulo: "E-mail com lista de pacientes enviado ao destinatário errado",
      descricao: "Planilha de agendamentos da semana encaminhada a um fornecedor por engano.",
      detectado_em: haDias(1),
      gravidade: "alta",
      categoria: "envio_indevido",
      titulares_afetados: 86,
      dados_afetados: "Nome, telefone, procedimento agendado",
      situacao: "em_tratamento",
      risco_relevante: true,
      comunicado_anpd: false,
      comunicado_titulares: false,
      acao_ids: [],
      fases: {
        "1": fase(0.9, {
          onde: "E-mail da recepção",
          quem_relatou: "Recepcionista que enviou a mensagem",
          como: "O fornecedor respondeu avisando que recebeu a planilha por engano.",
          alcance: "Uma planilha com os agendamentos da semana.",
          afeta_dados: true,
        }),
        "2": fase(0.5, {
          categoria: "envio_indevido",
          gravidade: "alta",
          titulares: "86",
          dados: "Nome, telefone, procedimento agendado",
          relacao_titulares: "Pacientes, residentes no Brasil",
          criterios: ["sensiveis"],
          efeito_significativo: true,
          medidas_protecao: "Nenhuma: planilha sem senha.",
          justificativa: "Procedimento agendado revela dado de saúde. Pode causar dano moral e discriminação.",
        }),
        "3": fase(null, { evidencias: true }),
      },
    },
    {
      id: "i2",
      cliente_id: "c1",
      tipo: "incidente",
      titulo: "Notebook do RH furtado em viagem",
      descricao: "Equipamento com disco criptografado. Senha não estava anotada.",
      detectado_em: haDias(48),
      gravidade: "baixa",
      categoria: "perda_furto",
      titulares_afetados: null,
      dados_afetados: "Arquivos de RH (disco criptografado)",
      situacao: "encerrado",
      risco_relevante: false,
      comunicado_anpd: false,
      comunicado_titulares: false,
      encerrado_em: haDias(30),
      acao_ids: [],
      fases: {
        "1": fase(48, { onde: "Viagem a cliente", quem_relatou: "Analista de RH", afeta_dados: true }),
        "2": fase(47, {
          categoria: "perda_furto",
          gravidade: "baixa",
          dados: "Arquivos de RH",
          relacao_titulares: "Colaboradores",
          criterios: ["larga_escala"],
          efeito_significativo: false,
          medidas_protecao: "Disco com criptografia completa e senha forte.",
          justificativa: "Dados ininteligíveis para terceiros por causa da criptografia. Sem risco relevante.",
        }),
        "3": fase(47, { isolado: true, senhas: true, acoes_contencao: "Acessos do usuário revogados e equipamento bloqueado remotamente." }),
        "4": fase(45, { corrigido: true, acoes_recuperacao: "Novo equipamento entregue com a imagem padrão." }),
        "5": fase(45, { sem_comunicacao: "A análise concluiu que não há risco ou dano relevante: disco criptografado." }),
        "6": fase(30, { causa_raiz: "Equipamento deixado no carro durante a viagem.", acoes_melhoria: "Orientar sobre guarda de equipamentos em viagens", relatorio_completo: true }),
      },
    },
    {
      id: "i3",
      cliente_id: "c1",
      tipo: "nao_conformidade",
      titulo: "Currículos impressos guardados em armário sem chave",
      descricao: "Na verificação do RH, currículos de candidatos de 2024 estavam em armário aberto na sala de reuniões.",
      detectado_em: haDias(12),
      gravidade: "media",
      area: "Recursos Humanos",
      titulares_afetados: null,
      dados_afetados: null,
      situacao: "em_tratamento",
      comunicado_anpd: false,
      comunicado_titulares: false,
      acao_ids: [],
      fases: {
        "1": fase(12, { quem_relatou: "Consultoria, na verificação do RH", evidencia: "Foto do armário e lista das pastas." }),
        "2": fase(11, { origem: "verificacao", gravidade: "media", area: "Recursos Humanos", riscos: "Acesso indevido a dados de candidatos.", area_avisada: true }),
        "3": fase(10, { acao_imediata: "Pastas transferidas para o arquivo com chave do RH.", responsavel: "Coordenação de RH", normalizado: true }),
        "4": fase(null, { porques: ["Os currículos estavam no armário aberto", "Não havia lugar definido para guardar"] }),
      },
    },
    {
      id: "i4",
      cliente_id: "c1",
      tipo: null,
      titulo: "Planilha de ponto compartilhada com link público",
      descricao: "Um colaborador percebeu que a planilha de ponto da produção pode ser aberta por qualquer pessoa com o link.",
      detectado_em: haDias(0.2),
      gravidade: "media",
      relatado_por: "Colaborador da produção",
      titulares_afetados: null,
      dados_afetados: null,
      situacao: "aberto",
      comunicado_anpd: false,
      comunicado_titulares: false,
      acao_ids: [],
      fases: {},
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
    { ...a("a1", "c1", "Nomear encarregado e publicar o canal de contato no site", "Governança", "alta", -3, "concluida", "Diretoria"), concluida_em: haDias(4) },
    a("a2", "c1", "Definir prazo de conservação de currículos", "Recursos Humanos", "media", 6, "em_andamento", "Juliana — RH"),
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
    {
      id: "d3",
      cliente_id: "c1",
      fornecedor_id: "fo1",
      modelo: "avaliacao-operador",
      titulo: "Avaliação de operador — Clínica de medicina do trabalho",
      respondente_nome: "Dr. Paulo Mendes",
      respondente_email: "contato@clinica.example",
      token: "demo-operador-clinica",
      situacao: "respondida",
      respostas: {
        "opg-1": r("nao"), "opg-2": r("nao"), "opg-3": r("parcial", "Termo de confidencialidade só para médicos."), "opg-4": r("nao"),
        "opi-1": r("sim"), "opi-2": r("nao", "Laboratório parceiro faz os exames complementares."), "opi-3": r("sim"), "opi-4": r("nao"),
        "ops-1": r("parcial"), "ops-2": r("nao"), "ops-3": r("nao"), "ops-4": r("sim"), "ops-5": r("nao"), "ops-6": r("nao"),
        "opn-1": r("nao"), "opn-2": r("nao"),
        "opt-1": r("parcial"), "opt-2": r("sim"),
      },
      nota: null,
      plano_gerado: false,
      criado_em: haDias(25),
      respondida_em: haDias(20),
    },
  ];

  const semRisco = { risco_descricao: null, impacto: null, probabilidade: null, acao_controle: null, acao_prazo: null, acao_responsavel: null };
  const sistemas: Sistema[] = [
    { ...semRisco, id: "si1", cliente_id: "c1", nome: "ERP (folha e financeiro)", hospedagem: "Nuvem (SaaS)", certificacoes: "ISO 27001", responsavel_ambiente: "Fornecedor do ERP", responsavel_operacao: "TI interna", localizacao: "Brasil", observacoes: null },
    { ...semRisco, id: "si2", cliente_id: "c1", nome: "Servidor de arquivos do RH", hospedagem: "Local (servidor próprio)", certificacoes: null, responsavel_ambiente: "TI interna", responsavel_operacao: "TI interna", localizacao: "Brasil", observacoes: "Pasta compartilhada com acesso por grupo do AD", risco_descricao: "Pasta com permissões amplas herdadas", impacto: 4, probabilidade: 3, acao_controle: "Revisar permissões da pasta do RH", acao_prazo: dataEmDias(20), acao_responsavel: "TI interna" },
    { ...semRisco, id: "si3", cliente_id: "c1", nome: "CFTV", hospedagem: "Local (servidor próprio)", certificacoes: null, responsavel_ambiente: "Empresa de segurança", responsavel_operacao: "Portaria", localizacao: "Brasil", observacoes: "Gravações por 90 dias" },
  ];
  const fornecedores: Fornecedor[] = [
    { ...semRisco, id: "fo1", cliente_id: "c1", nome: "Clínica de medicina do trabalho", razao_social: null, cnpj: null, contrato: "CT-014", area: "Segurança do Trabalho", objeto: "Exames ocupacionais (PCMSO)", inicio: null, vigencia: "12 meses", renovacao: "Automática", criticidade: "Alta", tipos_dados: "Dados sensíveis (saúde)", comentarios: null, encarregado_nome: null, encarregado_email: null, qualificacao_tipo: null, qualificacao_data: null, qualificacao_resultado: null, risco_descricao: "Contrato sem cláusula de proteção de dados", impacto: 5, probabilidade: 3, acao_controle: "Assinar aditivo de proteção de dados", acao_prazo: dataEmDias(2), acao_responsavel: "Consultoria" },
    { ...semRisco, id: "fo2", cliente_id: "c1", nome: "Contabilidade terceirizada", razao_social: null, cnpj: null, contrato: "CT-002", area: "Recursos Humanos", objeto: "Folha de pagamento e eSocial", inicio: null, vigencia: "Indeterminado", renovacao: null, criticidade: "Alta", tipos_dados: "Dados pessoais e sensíveis", comentarios: null, encarregado_nome: "Renata Alves", encarregado_email: "dpo@contabil.example", qualificacao_tipo: "Questionário", qualificacao_data: haDias(120).slice(0, 10), qualificacao_resultado: "Aprovado", aditivo_enviado_em: haDias(150).slice(0, 10), aditivo_assinado_em: haDias(130).slice(0, 10), impacto: 4, probabilidade: 1, risco_descricao: null, acao_controle: null, acao_prazo: null, acao_responsavel: null },
    { ...semRisco, id: "fo3", cliente_id: "c1", papel: "controlador", nome: "Banco da folha de pagamento", razao_social: null, cnpj: null, contrato: "CT-021", area: "Recursos Humanos", objeto: "Conta-salário e crédito consignado dos empregados", inicio: null, vigencia: "24 meses", renovacao: "Automática", criticidade: "Média", tipos_dados: "Nome, CPF, salário, dados bancários", comentarios: "O banco usa os dados também para a relação própria com o correntista.", encarregado_nome: null, encarregado_email: null, qualificacao_tipo: null, qualificacao_data: null, qualificacao_resultado: null, risco_descricao: null, impacto: 3, probabilidade: 2, acao_controle: null, acao_prazo: null, acao_responsavel: null },
  ];
  processos.find((x) => x.id === "p1")!.sistema_ids = ["si1", "si2"];
  sistemas.find((x) => x.id === "si1")!.controles = {
    "5.15": { situacao: "atende", descricao: "Perfis por departamento, revisados pelo TI a cada semestre." },
    "5.17": { situacao: "parcial", descricao: "Permite senha forte, mas a regra não está ativada." },
    "5.23": { situacao: "atende", descricao: "Contrato com o fornecedor prevê ISO 27001 e data center no Brasil." },
    "5.24": { situacao: "nao", descricao: "Não há procedimento de incidentes." },
    "8.2": { situacao: "parcial", descricao: "Um usuário administrador compartilhado pela equipe de TI." },
    "8.5": { situacao: null, descricao: "Login integrado ao AD da empresa." },
    "8.13": { situacao: "atende", descricao: "Backup diário do fornecedor, com retenção de 30 dias." },
    "8.15": { situacao: null, descricao: "Logs gravados na base do próprio sistema; só o administrador consulta." },
    "8.24": { situacao: "atende", descricao: "Acesso por HTTPS; base criptografada pelo fornecedor." },
    "7.1": { situacao: "na" },
    "7.2": { situacao: "na" },
  };
  processos.find((x) => x.id === "p1")!.fornecedor_ids = ["fo2", "fo3"];
  processos.find((x) => x.id === "p2")!.fornecedor_ids = ["fo1"];
  processos.find((x) => x.id === "p3")!.sistema_ids = ["si3"];
  const compartilhamentos: Compartilhamento[] = [
    { ...semRisco, id: "co1", cliente_id: "c1", processo_id: "p1", origem: "RH", destino: "Contabilidade terceirizada", dados: "Nome, CPF, salário, dados bancários", dados_sensiveis: false, meio: "Eletrônico", volume: "21 a 100", frequencia: "Mensal", metodo: "E-mail comum", internacional: false, observacoes: null, risco_descricao: "Planilha de folha enviada por e-mail sem senha", impacto: 4, probabilidade: 4, acao_controle: "Passar a usar o portal da contabilidade", acao_prazo: dataEmDias(15), acao_responsavel: "Juliana — RH" },
    { ...semRisco, id: "co2", cliente_id: "c1", processo_id: "p2", origem: "Segurança do Trabalho", destino: "Clínica de medicina do trabalho", dados: "Nome, CPF, função, riscos ocupacionais", dados_sensiveis: true, meio: "Eletrônico", volume: "< 6", frequencia: "Sob demanda", metodo: "Sistema (CRM, ERP, ITSM)", internacional: false, observacoes: null },
    { ...semRisco, id: "co3", cliente_id: "c1", processo_id: "p1", origem: "RH", destino: "Banco da folha de pagamento", dados: "Nome, CPF, salário, dados bancários", dados_sensiveis: false, meio: "Eletrônico", volume: "21 a 100", frequencia: "Mensal", metodo: "Arquivo de remessa pelo internet banking", internacional: false, observacoes: "Uso compartilhado: o banco é controlador da conta-salário." },
  ];

  // Biblioteca de documentos: política aprovada há mais de um ano (revisão vencida) e um termo em rascunho
  const c1 = clientes.find((c) => c.id === "c1")!;
  const gerar = (modelo: string, p: Record<string, string>) =>
    modeloDocumento(modelo)!.gerar({
      cliente: c1,
      p,
      processos: processos.filter((x) => x.cliente_id === "c1"),
      compartilhamentos: compartilhamentos.filter((x) => x.cliente_id === "c1"),
      fornecedores: fornecedores.filter((x) => x.cliente_id === "c1"),
      sistemas: sistemas.filter((x) => x.cliente_id === "c1"),
      portal: `/portal/${c1.slug}`,
    });
  const pPolitica = { endereco: "Av. das Indústrias, 1500, Distrito Industrial, Contagem/MG, 32000-000", site: "" };
  const politica = gerar("politica-privacidade", pPolitica);
  const pTermo = { endereco: pPolitica.endereco, cidade: "Contagem/MG" };
  const documentos: Documento[] = [
    {
      id: "doc1", cliente_id: "c1", modelo: "politica-privacidade", titulo: "Política de privacidade", codigo: "POL-01", parametros: pPolitica,
      conteudo: politica, situacao: "aprovado", versao: 1, aprovado_em: haDias(400), aprovado_por: "Ricardo Alves — Diretor", proxima_revisao: dataEmDias(-35),
      versoes: [{ versao: 1, aprovado_em: haDias(400), aprovado_por: "Ricardo Alves — Diretor", alteracoes: "Emissão inicial.", conteudo: politica }],
      criado_em: haDias(410), atualizado_em: haDias(400),
    },
    {
      id: "doc2", cliente_id: "c1", modelo: "confidencialidade-colaborador", titulo: "Termo de confidencialidade – colaborador", codigo: null, parametros: pTermo,
      conteudo: gerar("confidencialidade-colaborador", pTermo), situacao: "rascunho", versao: 0, aprovado_em: null, aprovado_por: null, proxima_revisao: null,
      versoes: [], criado_em: haDias(3), atualizado_em: haDias(3),
    },
  ];

  // Gestão de riscos: tratamentos de exemplo no c1
  const tr = (t: Partial<TratamentoRisco> & Pick<TratamentoRisco, "id" | "origem">): TratamentoRisco => ({
    cliente_id: "c1", origem_id: null, titulo: null, area: null, risco_descricao: null, impacto: null, probabilidade: null,
    acao_controle: null, acao_prazo: null, acao_responsavel: null, resposta: null, residual_impacto: null, residual_probabilidade: null,
    justificativa: null, decisao: null, decidido_por: null, decidido_em: null, observacao_decisao: null, acao_id: null, atualizado_em: haDias(5), ...t,
  });
  const riscos: TratamentoRisco[] = [
    tr({ id: "r1", origem: "fornecedor", origem_id: "fo1", resposta: "transferir", acao_id: "a3" }),
    tr({ id: "r2", origem: "sistema", origem_id: "si2", resposta: "mitigar", residual_impacto: 4, residual_probabilidade: 2, justificativa: "Mesmo após a revisão, a pasta continua acessível a todo o RH." }),
    tr({ id: "r3", origem: "avulso", titulo: "Colaboradores sem treinamento periódico em proteção de dados", area: "Governança", risco_descricao: "Erros de envio e de descarte por falta de orientação", impacto: 3, probabilidade: 4, acao_controle: "Treinamento anual obrigatório com registro de presença", acao_prazo: dataEmDias(40), acao_responsavel: "Consultoria", resposta: "mitigar", residual_impacto: 3, residual_probabilidade: 2 }),
    tr({ id: "r4", origem: "avulso", titulo: "Câmeras de CFTV com visão parcial do refeitório", area: "Portaria", risco_descricao: "Captação de imagem em área de descanso", impacto: 3, probabilidade: 3, resposta: "aceitar", justificativa: "Cobertura necessária para a saída de emergência.", decisao: "aceito", decidido_por: "Ricardo Alves — Diretor", decidido_em: haDias(30).slice(0, 10) }),
  ];

  // Revisão semestral do mapa de riscos feita há cerca de 7 meses (a próxima já venceu)
  const rr = (chave: string, titulo: string, origem: RiscoRetratado["origem"], pontos: number, residual: number | null, situacao: string): RiscoRetratado => {
    const nv = (n: number | null) => (n === null ? null : n >= 15 ? "alto" : n >= 7 ? "medio" : "baixo");
    return { chave, titulo, origem, pontos, nivel: nv(pontos), residualPontos: residual, residualNivel: nv(residual), situacao };
  };
  const realizada = haDias(200).slice(0, 10);
  const proxima = new Date(`${realizada}T12:00:00Z`);
  proxima.setUTCMonth(proxima.getUTCMonth() + 6);
  const revisoes_riscos: RevisaoRiscos[] = [
    {
      id: "rv1",
      cliente_id: "c1",
      realizada_em: realizada,
      participantes: "Mariana Couto (encarregado), Ricardo Alves (diretoria), Juliana (RH), TI interna",
      contexto: "Implantação do registro das operações no RH e na Segurança do Trabalho.",
      conclusoes: "Riscos altos concentrados em documentos físicos e em envio de dados por e-mail. Diretoria aceitou o risco das câmeras do refeitório.",
      propostas: "Guardar ASOs em armário com chave\nRevisar permissões da pasta do RH",
      acao_ids: [],
      apresentada_diretoria_em: realizada,
      proxima_em: proxima.toISOString().slice(0, 10),
      resumo: { total: 6, altos: 4, medios: 2, semTratamento: 3, aguardando: 0, vencidas: 0, residualAcimaDeBaixo: 2 },
      riscos: [
        rr("compartilhamento-co1", "Uso compartilhado com Contabilidade terceirizada", "compartilhamento", 20, null, "sem_tratamento"),
        rr("fornecedor-fo1", "Clínica de medicina do trabalho", "fornecedor", 15, null, "sem_tratamento"),
        rr("processo-p2", "Exames ocupacionais (ASO)", "processo", 15, null, "sem_tratamento"),
        rr("avulso-x1", "Pendrives sem controle na expedição", "avulso", 16, 4, "controlado"),
        rr("sistema-si2", "Servidor de arquivos do RH", "sistema", 12, 8, "em_tratamento"),
        rr("avulso-r4", "Câmeras de CFTV com visão parcial do refeitório", "avulso", 9, 9, "aceito"),
      ],
      registrado_por: "Consultor (demonstração)",
      criado_em: haDias(200),
    },
  ];

  // Relatório de impacto em elaboração para os exames ocupacionais (dado sensível de saúde)
  const rascunho = rascunhoInicial({
    cliente: c1,
    processos: processos.filter((x) => x.id === "p2"),
    sistemas: sistemas.filter((x) => x.cliente_id === "c1"),
    fornecedores: fornecedores.filter((x) => x.cliente_id === "c1"),
    compartilhamentos: compartilhamentos.filter((x) => x.cliente_id === "c1"),
  });
  const avaliar = [
    { impacto: 5, probabilidade: 3, impacto_residual: 5, probabilidade_residual: 1 },
    { impacto: 4, probabilidade: 3, impacto_residual: 4, probabilidade_residual: 2 },
  ];
  rascunho.riscos.forEach((x, i) => Object.assign(x, avaliar[i] ?? {}));
  const relatorios_impacto: RelatorioImpacto[] = [
    {
      ...rascunho,
      id: "ri1",
      cliente_id: "c1",
      titulo: "Exames ocupacionais e saúde do trabalhador",
      codigo: "RIPD-01",
      processo_ids: ["p2"],
      situacao: "rascunho",
      versao: 0,
      aprovado_em: null,
      aprovado_por: null,
      proxima_revisao: null,
      versoes: [],
      acao_ids: [],
      criado_em: haDias(6),
      atualizado_em: haDias(2),
    },
  ];

  // Avaliação de legítimo interesse da portaria (câmeras e registro de visitantes), aprovada há cerca de 10 meses
  const p3 = processos.find((x) => x.id === "p3")!;
  const resp = respostasIniciais(p3);
  const j = (resposta: "sim" | "parcial" | "nao", justificativa: string) => ({ resposta, justificativa });
  Object.assign(resp, {
    licito: j("sim", "Segurança patrimonial e das pessoas no site industrial."),
    concreto: j("sim", "Histórico de furtos de sucata no pátio em 2025."),
    finalidade: j("sim", "Controle de entrada e prevenção de furtos, definida na política de segurança."),
    beneficio: j("sim", "Também protege visitantes e prestadores dentro da fábrica."),
    minimos: j("parcial", "A cópia do documento de identidade não é necessária: basta o número."),
    menos_intrusivo: j("sim", "Rondas sem câmeras não cobrem o pátio à noite."),
    outra_base: j("nao", "Não há obrigação legal nem contrato com o visitante."),
    expectativa: j("sim", "Placas de aviso na entrada; prática comum em indústrias."),
    vulneraveis: j("nao", "Visitantes e prestadores adultos."),
    dano: j("nao", "Imagens usadas só para segurança."),
    monitoramento: j("parcial", "Câmeras fixas na portaria e no pátio, sem reconhecimento facial."),
    transparencia: j("parcial", "Há placas, mas sem o contato do encarregado."),
    oposicao: j("sim", "O visitante pode pedir para ser atendido fora da área filmada."),
    seguranca: j("sim", "Gravador em sala fechada, acesso só da segurança, retenção de 90 dias."),
  });
  const lia: AvaliacaoLegitimoInteresse = {
    id: "li1",
    cliente_id: "c1",
    processo_id: "p3",
    titulo: "Controle de acesso à portaria",
    interessado: "controlador",
    interesse: "Proteger o patrimônio e as pessoas na portaria e no pátio, controlando quem entra na fábrica.",
    respostas: resp,
    salvaguardas: "Deixar de copiar o documento de identidade, anotando só o número\nIncluir o contato do encarregado nas placas de aviso",
    conclusao: "favoravel_salvaguardas",
    parecer: "De acordo. As salvaguardas devem estar implantadas em até 60 dias.",
    situacao: "aprovado",
    versao: 1,
    aprovado_em: haDias(320).slice(0, 10),
    aprovado_por: "Ricardo Alves (diretoria)",
    proxima_revisao: dataEmDias(45),
    versoes: [],
    acao_ids: [],
    criado_em: haDias(330),
    atualizado_em: haDias(320),
  };
  lia.versoes = [{ versao: 1, aprovado_em: lia.aprovado_em!, aprovado_por: lia.aprovado_por, conteudo: textoLegitimo(lia, c1, p3) }];

  // Transferência internacional do cadastro de clientes (ERP em nuvem com servidores fora do Brasil):
  // cláusulas-padrão escolhidas, mas ainda sem data de inclusão no contrato
  const transferencias_internacionais: TransferenciaInternacional[] = [
    {
      id: "ti1",
      cliente_id: "c1",
      processo_ids: ["p4"],
      destinatario: "Fornecedor do ERP em nuvem",
      fornecedor_id: null,
      sistema_id: null,
      paises: "Estados Unidos",
      papel_destinatario: "operador",
      dados: "Nome do contato, e-mail e telefone de clientes",
      dados_sensiveis: false,
      finalidade: "Hospedagem do ERP usado para pedidos, notas fiscais e cobrança",
      mecanismo: "clausulas_padrao",
      mecanismo_detalhe: "Contrato de licença renovado anualmente; aditivo com as cláusulas-padrão enviado ao fornecedor.",
      instrumento_em: null,
      respostas: {
        destino: { resposta: "parcial", observacao: "O fornecedor informou os EUA, mas não a lista de subcontratados." },
        minimos: { resposta: "sim", observacao: null },
        instrumento: { resposta: "parcial", observacao: "Contrato sem cláusula de devolução dos dados." },
        criptografia: { resposta: "sim", observacao: "Criptografia em trânsito e em repouso, segundo o fornecedor." },
        acesso_governo: { resposta: "parcial", observacao: "Há leis de acesso por autoridades; dados de baixo risco." },
        incidentes: { resposta: null, observacao: null },
        direitos: { resposta: "sim", observacao: null },
        transparencia: { resposta: "nao", observacao: "Aviso de privacidade não cita a transferência." },
        registro: { resposta: "sim", observacao: null },
      },
      medidas: "Obter do fornecedor a lista de subcontratados e países\nIncluir a transferência e o país no aviso de privacidade",
      conclusao: null,
      avaliado_em: haDias(20).slice(0, 10),
      avaliado_por: "Consultoria",
      proxima_revisao: dataEmDias(345),
      acao_ids: [],
      criado_em: haDias(20),
      atualizado_em: haDias(20),
    },
  ];

  const acao = (id: string, cliente_id: string, campos: Partial<AcaoEducativa> & Pick<AcaoEducativa, "titulo" | "tipo">): AcaoEducativa => ({
    id,
    cliente_id,
    temas: [],
    areas: [],
    publico: null,
    modalidade: "presencial",
    instrutor: null,
    data: null,
    duracao_min: null,
    conteudo: null,
    material_url: null,
    participantes: [],
    confidencialidade: false,
    situacao: "realizada",
    eficacia_prevista: null,
    eficacia_em: null,
    eficacia_resultado: null,
    eficacia_metodo: null,
    eficacia_observacao: null,
    acao_ids: [],
    criado_em: haDias(420),
    atualizado_em: haDias(30),
    ...campos,
  });
  const pessoa = (nome: string, area: string, presente = true, nota: number | null = null) => ({ nome, area, presente, nota });
  const acoes_educativas: AcaoEducativa[] = [
    acao("ae1", "c1", {
      titulo: "Integração: LGPD e segurança da informação",
      tipo: "integracao",
      temas: ["fundamentos", "seguranca", "confidencialidade"],
      instrutor: "Encarregado (consultoria)",
      data: dataEmDias(-400),
      duracao_min: 90,
      conteudo: "### Fundamentos da LGPD\n- O que é dado pessoal e dado pessoal sensível (art. 5º, I e II)\n- Princípios do art. 6º\n\n### Segurança no dia a dia\n- Senhas, bloqueio de tela e e-mails falsos\n\n### Confidencialidade e políticas internas\n- Política de privacidade e termo de confidencialidade",
      participantes: [pessoa("Bruno Teixeira", "Comercial"), pessoa("Carla Nunes", "Portaria"), pessoa("Diego Alves", "Recursos Humanos"), pessoa("Elisa Prado", "Segurança do Trabalho"), pessoa("Fábio Reis", "Portaria", false)],
      confidencialidade: true,
      eficacia_prevista: dataEmDias(-370),
      eficacia_em: dataEmDias(-372),
      eficacia_resultado: "eficaz",
      eficacia_metodo: "Questionário aplicado após a ação",
    }),
    acao("ae2", "c1", {
      titulo: "Reciclagem anual do RH e da Segurança do Trabalho",
      tipo: "reciclagem",
      temas: ["area", "direitos", "sensiveis"],
      areas: ["Recursos Humanos", "Segurança do Trabalho"],
      publico: "Analistas de RH, técnico de segurança e recepção da clínica interna",
      instrutor: "Encarregado (consultoria)",
      data: dataEmDias(-40),
      duracao_min: 120,
      participantes: [pessoa("Diego Alves", "Recursos Humanos", true, 9), pessoa("Gabriela Moura", "Recursos Humanos", true, 7.5), pessoa("Elisa Prado", "Segurança do Trabalho", true, 8), pessoa("Hugo Martins", "Recursos Humanos", false)],
      confidencialidade: true,
      eficacia_prevista: dataEmDias(-10),
    }),
    acao("ae3", "c1", {
      titulo: "Palestra: e-mails falsos e golpes por mensagem",
      tipo: "palestra",
      temas: ["seguranca", "incidentes"],
      modalidade: "online",
      instrutor: "TI interna",
      data: dataEmDias(20),
      duracao_min: 45,
      situacao: "planejada",
      eficacia_prevista: null,
    }),
    acao("ae4", "c2", {
      titulo: "Comunicado: dados de pacientes no WhatsApp",
      tipo: "comunicado",
      temas: ["sensiveis", "seguranca"],
      modalidade: "material",
      data: dataEmDias(-20),
      conteudo: "- Envie resultados de exames só pelo sistema da clínica\n- Confirme o número do paciente antes de mandar mensagens\n- Não use o celular pessoal para falar com pacientes",
    }),
  ];
  const ae2 = acoes_educativas.find((a) => a.id === "ae2")!;
  ae2.conteudo = pautaSugerida(ae2.temas, ae2.areas, processos);

  // Cookies: site institucional da fundição com banner instalado; site da clínica cadastrado, sem instalação
  const ck = (nome: string, campos: Partial<SiteCookies["cookies"][number]> = {}) =>
    completar({ nome, fornecedor: null, categoria: "necessarios", finalidade: null, duracao: null, terceiro: false, pais: null, ...campos });
  const cookiesFundicao = [
    ck("PHPSESSID"),
    ck("__cf_bm", { categoria: "necessarios" }),
    ck("consentimento_cookies_sa1demo0000000000000", { categoria: "necessarios" }),
    ck("_ga", { categoria: "estatisticas" }),
    ck("_ga_ABC123", { categoria: "estatisticas" }),
    ck("_gcl_au", { categoria: "publicidade" }),
    ck("_fbp", { categoria: "publicidade" }),
    ck("YSC", { categoria: "funcionais", terceiro: true }),
    ck("idioma_preferido", { categoria: "funcionais", fornecedor: "Site", duracao: "1 ano", finalidade: "Guarda o idioma escolhido pelo visitante." }),
  ];
  const cli1 = clientes.find((c) => c.id === "c1")!;
  const cli2 = clientes.find((c) => c.id === "c2")!;
  const sites_cookies: SiteCookies[] = [
    {
      id: "sc1",
      cliente_id: "c1",
      nome: "Site institucional",
      dominio: "serraazul.example",
      chave: "sa1demo0000000000000",
      ativo: true,
      banner: bannerPadrao(cli1),
      cookies: cookiesFundicao,
      versao: 2,
      assinatura: assinaturaCookies(cookiesFundicao),
      revisado_em: dataEmDias(-75),
      proxima_revisao: dataEmDias(290),
      criado_em: haDias(200),
      atualizado_em: haDias(75),
    },
    {
      id: "sc2",
      cliente_id: "c2",
      nome: "Site de agendamento",
      dominio: "bemviver.example",
      chave: "bv2demo0000000000000",
      ativo: true,
      banner: { ...bannerPadrao(cli2), posicao: "canto", cor: "#2d5b8a" },
      cookies: [ck("JSESSIONID"), ck("_ga", { categoria: "estatisticas" }), ck("_hjSessionUser_123", { categoria: "estatisticas" }), ck("agenda_token", { categoria: "necessarios" })],
      versao: 1,
      assinatura: "",
      revisado_em: null,
      proxima_revisao: null,
      criado_em: haDias(10),
      atualizado_em: haDias(10),
    },
  ];
  sites_cookies[1].assinatura = assinaturaCookies(sites_cookies[1].cookies);

  // Equipe da consultoria (nomes fictícios) e uma pessoa da diretoria da fundição com acesso de cliente
  const membros: Membro[] = [
    { id: "u-admin", nome: "Consultor (demonstração)", email: "demo@consultoria.example", papel: "admin", cliente_id: null, ativo: true, criado_em: haDias(300) },
    { id: "u-ana", nome: "Ana Ribeiro", email: "ana.ribeiro@consultoria.example", papel: "analista", cliente_id: null, ativo: true, criado_em: haDias(120) },
    { id: "u-auditor", nome: "Paulo Mendes", email: "paulo.mendes@consultoria.example", papel: "leitura", cliente_id: null, ativo: true, criado_em: haDias(40) },
    { id: "u-cliente", nome: "Renata Lopes (diretoria)", email: "renata.lopes@serraazul.example", papel: "cliente", cliente_id: "c1", ativo: true, criado_em: haDias(30) },
  ];
  const historico: RegistroHistorico[] = [
    { id: "h1", cliente_id: "c1", tabela: "processos", registro_id: "p1", descricao: processos.find((p) => p.id === "p1")?.nome ?? "Operação", operacao: "alteracao", campos: ["base_legal", "retencao"], usuario_nome: "Ana Ribeiro", em: haDias(6) },
    { id: "h2", cliente_id: "c1", tabela: "acoes_educativas", registro_id: "ae2", descricao: "Reciclagem anual do RH e da Segurança do Trabalho", operacao: "inclusao", campos: [], usuario_nome: "Ana Ribeiro", em: haDias(40) },
    { id: "h3", cliente_id: "c1", tabela: "sites_cookies", registro_id: "sc1", descricao: "Site institucional", operacao: "alteracao", campos: ["cookies", "versao", "assinatura"], usuario_nome: "Consultor (demonstração)", em: haDias(75) },
  ];

  // ~45 dias de escolhas no site da fundição, com sorteio fixo (sempre os mesmos números)
  let semente = 7;
  const sorteio = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  const navegadores = ["Chrome / Windows", "Chrome / Android", "Safari / iOS", "Edge / Windows", "Firefox / Linux"];
  const paginas = ["/", "/", "/produtos", "/contato", "/trabalhe-conosco", "/sobre"];
  const consentimentos_cookies: ConsentimentoCookies[] = [];
  for (let i = 0; i < 160; i++) {
    const x = sorteio();
    const acao: AcaoConsentimento = x < 0.55 ? "aceitar_todos" : x < 0.82 ? "rejeitar" : "personalizar";
    const escolhas: Record<CategoriaOpcional, boolean> =
      acao === "aceitar_todos"
        ? { funcionais: true, estatisticas: true, publicidade: true }
        : acao === "rejeitar"
          ? { funcionais: false, estatisticas: false, publicidade: false }
          : { funcionais: sorteio() < 0.8, estatisticas: sorteio() < 0.7, publicidade: false };
    consentimentos_cookies.push({
      id: `cc${i}`,
      cliente_id: "c1",
      site_id: "sc1",
      registrado_em: new Date(agora() - Math.floor(sorteio() * 45 * dia) - 3_600_000).toISOString(),
      identificador: `demo-${(i * 7919).toString(36).padStart(6, "0")}-visitante`,
      versao: 2,
      escolhas,
      acao,
      pagina: paginas[Math.floor(sorteio() * paginas.length)],
      navegador: navegadores[Math.floor(sorteio() * navegadores.length)],
    });
  }
  return { clientes, processos, solicitacoes, incidentes, acoes, avaliacoes, sistemas, fornecedores, compartilhamentos, documentos, riscos, relatorios_mensais: [], revisoes_riscos, relatorios_impacto, avaliacoes_legitimo_interesse: [lia], transferencias_internacionais, acoes_educativas, sites_cookies, consentimentos_cookies, membros, convites: [], historico, protocolo: 45 };
}

const g = globalThis as unknown as { __baseDemo?: BaseDemo };

export function baseDemo(): BaseDemo {
  if (!g.__baseDemo) g.__baseDemo = criarBase();
  return g.__baseDemo;
}
