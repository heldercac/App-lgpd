// Minuta de aditivo contratual de proteção de dados entre controlador (cliente) e operador.
// Cobre o que os arts. 37, 39, 42, 46 a 49 e 18 da LGPD exigem do operador. É minuta: deve
// passar por revisão jurídica e ser ajustada ao contrato principal antes da assinatura.

export interface DadosAditivo {
  controlador: string;
  controladorCnpj: string | null;
  operador: string;
  operadorCnpj: string | null;
  contrato: string | null;
  objeto: string | null;
  dados: string | null;
  /** Horas que o operador tem para comunicar um incidente ao controlador */
  horasIncidente: number;
}

export interface Clausula {
  titulo: string;
  itens: string[];
}

export function clausulasAditivo(d: DadosAditivo): Clausula[] {
  const contrato = d.contrato ? `nº ${d.contrato}` : "firmado entre as partes";
  const objeto = d.objeto ? `, cujo objeto é ${d.objeto.replace(/\.$/, "")},` : "";
  return [
    {
      titulo: "Objeto",
      itens: [
        `Este aditivo integra o contrato ${contrato}${objeto} e regula o tratamento de dados pessoais que o OPERADOR realiza em nome do CONTROLADOR, nos termos da Lei nº 13.709/2018 (Lei Geral de Proteção de Dados Pessoais – LGPD).`,
        "Para este aditivo, os termos “dado pessoal”, “dado pessoal sensível”, “titular”, “tratamento”, “controlador”, “operador”, “encarregado”, “uso compartilhado de dados” e “transferência internacional de dados” têm o significado dado pelo art. 5º da LGPD.",
        d.dados
          ? `Os dados pessoais tratados em razão do contrato são: ${d.dados}. Qualquer ampliação depende de instrução escrita do CONTROLADOR.`
          : "Os dados pessoais tratados em razão do contrato são apenas os estritamente necessários à execução do objeto. Qualquer ampliação depende de instrução escrita do CONTROLADOR.",
      ],
    },
    {
      titulo: "Tratamento conforme as instruções do controlador",
      itens: [
        "O OPERADOR tratará os dados pessoais somente para executar o contrato e segundo as instruções do CONTROLADOR (art. 39), sendo vedado o uso para finalidade própria ou de terceiros.",
        "Se entender que uma instrução viola a LGPD ou outra norma, o OPERADOR avisará o CONTROLADOR por escrito antes de executá-la.",
        "O OPERADOR manterá registro das operações de tratamento que realizar em nome do CONTROLADOR (art. 37) e o apresentará quando solicitado.",
      ],
    },
    {
      titulo: "Confidencialidade e pessoal",
      itens: [
        "O OPERADOR garantirá que somente pessoas autorizadas e que precisem dos dados para executar o contrato tenham acesso a eles, todas sob dever de confidencialidade.",
        "O OPERADOR treinará periodicamente as pessoas que tratam os dados sobre proteção de dados e segurança da informação.",
      ],
    },
    {
      titulo: "Segurança da informação",
      itens: [
        "O OPERADOR adotará medidas de segurança, técnicas e administrativas, aptas a proteger os dados de acessos não autorizados e de situações acidentais ou ilícitas de destruição, perda, alteração, comunicação ou difusão (art. 46), incluindo no mínimo: controle de acesso por perfil, autenticação forte, criptografia em armazenamento e em trânsito quando aplicável, cópias de segurança e registro de acessos.",
        "O OPERADOR informará ao CONTROLADOR, mediante solicitação, as medidas adotadas e as certificações ou relatórios de auditoria de que disponha.",
      ],
    },
    {
      titulo: "Suboperadores",
      itens: [
        "O OPERADOR somente subcontratará o tratamento dos dados com autorização prévia e escrita do CONTROLADOR, impondo ao subcontratado as mesmas obrigações deste aditivo.",
        "O OPERADOR responde perante o CONTROLADOR pelos atos dos subcontratados.",
      ],
    },
    {
      titulo: "Transferência internacional",
      itens: [
        "O OPERADOR não tratará nem armazenará os dados fora do Brasil sem autorização prévia e escrita do CONTROLADOR. Quando autorizada, a transferência observará uma das hipóteses do art. 33 da LGPD e a regulamentação da ANPD.",
      ],
    },
    {
      titulo: "Incidentes de segurança",
      itens: [
        `O OPERADOR comunicará ao CONTROLADOR, em até ${d.horasIncidente} horas da ciência, qualquer incidente de segurança que envolva os dados pessoais tratados em razão do contrato, informando, no que souber: a natureza dos dados e os titulares afetados, as medidas de segurança existentes, os riscos e as medidas adotadas para reverter ou reduzir os efeitos.`,
        "O OPERADOR cooperará com o CONTROLADOR na apuração do incidente e na comunicação à ANPD e aos titulares (art. 48), que cabe ao CONTROLADOR, e não fará comunicação pública sobre o incidente sem autorização deste.",
      ],
    },
    {
      titulo: "Direitos dos titulares",
      itens: [
        "O OPERADOR encaminhará ao CONTROLADOR, em até 2 dias úteis, qualquer requerimento de titular que receber, sem respondê-lo diretamente, salvo instrução em contrário.",
        "O OPERADOR apoiará o CONTROLADOR no atendimento dos direitos previstos no art. 18 da LGPD, dentro dos prazos legais, inclusive na correção, no bloqueio e na eliminação de dados.",
      ],
    },
    {
      titulo: "Verificação pelo controlador",
      itens: [
        "O CONTROLADOR poderá verificar o cumprimento deste aditivo por questionário, análise de documentos ou auditoria, com aviso prévio razoável, e o OPERADOR fornecerá as informações necessárias.",
      ],
    },
    {
      titulo: "Término do tratamento",
      itens: [
        "Encerrado o contrato, o OPERADOR devolverá ou eliminará os dados pessoais, conforme escolha do CONTROLADOR, e declarará por escrito o cumprimento, salvo conservação exigida por lei (arts. 15 e 16).",
        "As obrigações de confidencialidade e segurança permanecem enquanto o OPERADOR mantiver dados do CONTROLADOR.",
      ],
    },
    {
      titulo: "Responsabilidade",
      itens: [
        "O OPERADOR responde pelos danos causados pelo tratamento quando descumprir a LGPD ou as instruções lícitas do CONTROLADOR (art. 42, § 1º, I), sem prejuízo das demais disposições do contrato.",
      ],
    },
    {
      titulo: "Disposições finais",
      itens: [
        "Em caso de conflito entre este aditivo e o contrato quanto ao tratamento de dados pessoais, prevalece este aditivo.",
        "Permanecem inalteradas as demais cláusulas do contrato.",
      ],
    },
  ];
}

// ---------------------------------------------------------------------------------------------
// Terceiro que é outro controlador: cláusula de uso compartilhado (art. 5º, XVI) ou acordo de
// controladoria conjunta (art. 42, § 1º, II). Texto próprio, também como minuta para revisão jurídica.

export interface DadosCompartilhamento {
  empresa: string;
  parceira: string;
  contrato: string | null;
  objeto: string | null;
  dados: string | null;
  horasIncidente: number;
}

const contratoDe = (d: DadosCompartilhamento) => (d.contrato ? `contrato nº ${d.contrato}` : "contrato firmado entre as partes");

export function clausulasUsoCompartilhado(d: DadosCompartilhamento): Clausula[] {
  return [
    {
      titulo: "Objeto",
      itens: [
        `Esta cláusula integra o ${contratoDe(d)}${d.objeto ? `, cujo objeto é ${d.objeto.replace(/\.$/, "")},` : ""} e regula o uso compartilhado de dados pessoais entre a EMPRESA e a PARCEIRA (art. 5º, XVI, da Lei nº 13.709/2018 – LGPD).`,
        "Cada parte atua como controladora independente do tratamento que realiza, decidindo sobre ele e respondendo por ele.",
        d.dados
          ? `São compartilhados apenas os seguintes dados pessoais: ${d.dados}.`
          : "São compartilhados apenas os dados pessoais estritamente necessários à finalidade descrita na cláusula seguinte.",
      ],
    },
    {
      titulo: "Finalidade e hipótese legal",
      itens: [
        "A PARCEIRA usará os dados recebidos somente para ________________________________, finalidade compatível com a que motivou a coleta pela EMPRESA.",
        "Cada parte declara ter hipótese legal válida para o seu tratamento (arts. 7º e 11 da LGPD). Quando a comunicação dos dados depender de consentimento, a EMPRESA obterá consentimento específico do titular para esse fim (art. 7º, § 5º).",
        "É vedado à PARCEIRA usar os dados para finalidade diferente ou repassá-los a terceiros sem base legal e sem informar a EMPRESA.",
      ],
    },
    {
      titulo: "Transparência e direitos dos titulares",
      itens: [
        "Cada parte informará os titulares, em seu aviso de privacidade, sobre o uso compartilhado e a sua finalidade (art. 9º, V), e dirá ao titular, quando ele pedir, com quem compartilhou os dados (art. 18, VII).",
        "Cada parte atende os requerimentos de titulares sobre o próprio tratamento. O requerimento recebido por uma parte que diga respeito à outra será encaminhado a ela em até 2 dias úteis.",
        "A parte que corrigir, anonimizar, bloquear ou eliminar dados a pedido do titular comunicará a outra para que faça o mesmo, salvo impossibilidade ou esforço desproporcional (art. 18, § 6º).",
      ],
    },
    {
      titulo: "Segurança e incidentes",
      itens: [
        "Cada parte manterá medidas técnicas e administrativas aptas a proteger os dados contra acessos não autorizados e situações acidentais ou ilícitas (art. 46).",
        "O envio dos dados será feito por meio seguro, combinado entre as partes, nunca por canal aberto sem proteção.",
        `A parte que sofrer incidente de segurança que envolva os dados compartilhados avisará a outra em até ${d.horasIncidente} horas do conhecimento. Cada parte é responsável por avaliar o incidente e, quando for o caso, comunicar a ANPD e os titulares sobre o tratamento que controla (art. 48).`,
      ],
    },
    {
      titulo: "Transferência internacional",
      itens: ["A PARCEIRA só transferirá os dados recebidos para outro país nas hipóteses do art. 33 da LGPD, informando a EMPRESA."],
    },
    {
      titulo: "Conservação e término",
      itens: [
        "Cada parte conservará os dados somente pelo tempo necessário à sua finalidade ou ao cumprimento de obrigação legal (arts. 15 e 16).",
        "Encerrado o contrato, cessa o envio de novos dados. A PARCEIRA eliminará os dados recebidos que não tenha base legal própria para manter.",
      ],
    },
    {
      titulo: "Responsabilidade",
      itens: [
        "Cada parte responde pelos danos causados pelo tratamento que realiza em violação à legislação (art. 42), sem prejuízo da responsabilidade solidária nos casos previstos em lei.",
      ],
    },
    {
      titulo: "Disposições finais",
      itens: ["As partes indicam como contato para assuntos de proteção de dados os respectivos encarregados: EMPRESA ________________; PARCEIRA ________________."],
    },
  ];
}

export function clausulasControladoriaConjunta(d: DadosCompartilhamento): Clausula[] {
  return [
    {
      titulo: "Objeto",
      itens: [
        `Este acordo integra o ${contratoDe(d)}${d.objeto ? `, cujo objeto é ${d.objeto.replace(/\.$/, "")},` : ""} e define as responsabilidades das partes, que decidem em conjunto as finalidades e os meios do tratamento de dados pessoais descrito abaixo.`,
        "Finalidade comum: ______________________________________________.",
        d.dados ? `Dados pessoais tratados: ${d.dados}.` : "Dados pessoais tratados: ______________________________________________.",
      ],
    },
    {
      titulo: "Divisão de responsabilidades",
      itens: [
        "Definição e registro da hipótese legal (arts. 7º e 11): ________________.",
        "Aviso de privacidade aos titulares sobre o tratamento conjunto (art. 9º): ________________.",
        "Coleta de consentimento, quando necessário, e registro da prova (art. 8º): ________________.",
        "Atendimento dos requerimentos de titulares (art. 18): ________________, que será o ponto de contato único informado aos titulares.",
        "Registro das operações de tratamento (art. 37): cada parte mantém o seu, com referência a este acordo.",
        "Relatório de impacto, se exigido (art. 38): elaborado em conjunto.",
      ],
    },
    {
      titulo: "Operadores",
      itens: [
        "A contratação de operadores para este tratamento será decidida em conjunto, e o contrato com cada operador terá as cláusulas exigidas pelo art. 39.",
      ],
    },
    {
      titulo: "Segurança e incidentes",
      itens: [
        "As partes definem em conjunto as medidas de segurança do tratamento (art. 46) e as revisam pelo menos uma vez por ano.",
        `A parte que tomar conhecimento de incidente avisará a outra em até ${d.horasIncidente} horas. A avaliação do risco é feita em conjunto e a comunicação à ANPD e aos titulares (art. 48) será feita por ________________, em nome das duas partes.`,
      ],
    },
    {
      titulo: "Responsabilidade",
      itens: [
        "As partes respondem solidariamente pelos danos causados aos titulares pelo tratamento conjunto (art. 42, § 1º, II), assegurado o direito de regresso de quem reparar o dano na medida da participação da outra (art. 42, § 4º).",
      ],
    },
    {
      titulo: "Término",
      itens: [
        "Encerrado o tratamento conjunto, as partes decidirão sobre a eliminação ou a conservação dos dados, observadas as hipóteses do art. 16, e registrarão a decisão.",
      ],
    },
    {
      titulo: "Disposições finais",
      itens: ["Encarregados das partes para assuntos deste acordo: ________________ e ________________."],
    },
  ];
}
