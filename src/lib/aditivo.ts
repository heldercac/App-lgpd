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
