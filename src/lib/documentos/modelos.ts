// Modelos da biblioteca de documentos. Os textos são próprios e seguem a estrutura de documentos
// usados em projetos de adequação. Onde possível, o conteúdo vem do registro das operações de
// tratamento do cliente (art. 37), e o que faltar fica marcado como [[a preencher]].
// Todos são minutas: devem passar por revisão jurídica antes de serem aprovados.
import { artigoBaseLegal, rotuloBaseLegal } from "../lgpd";
import type { Cliente, Compartilhamento, Fornecedor, Processo, Sistema } from "../tipos";

export interface ContextoDocumento {
  cliente: Cliente;
  /** parâmetros preenchidos na geração */
  p: Record<string, string>;
  processos: Processo[];
  compartilhamentos: Compartilhamento[];
  fornecedores: Fornecedor[];
  sistemas: Sistema[];
  /** endereço do portal do titular deste cliente */
  portal: string;
}

export interface Parametro {
  id: string;
  rotulo: string;
  ajuda?: string;
  tipo?: "texto" | "area";
  padrao?: string;
}

export type CategoriaDocumento = "Políticas" | "Termos e acordos" | "Governança";

export interface ModeloDocumento {
  id: string;
  nome: string;
  categoria: CategoriaDocumento;
  /** dispositivo da LGPD que o documento atende, em minúsculas para compor frases (ex.: "arts. 9º e 50") */
  referencia: string;
  descricao: string;
  /** o conteúdo é montado a partir do registro das operações */
  usaRegistro?: boolean;
  revisaoMeses: number;
  parametros: Parametro[];
  gerar(ctx: ContextoDocumento): string;
}

// ------------------------------------------------------------------ apoio

const P = {
  endereco: { id: "endereco", rotulo: "Endereço da sede", ajuda: "Rua, número, bairro, cidade/UF e CEP." },
  cidade: { id: "cidade", rotulo: "Cidade e UF", ajuda: "Usada no local de assinatura e no foro. Ex.: Belo Horizonte/MG." },
  representante: { id: "representante", rotulo: "Quem assina pela empresa", ajuda: "Nome e cargo do representante legal." },
  site: { id: "site", rotulo: "Site", ajuda: "Deixe em branco se a empresa não tiver site; a seção de cookies não será incluída." },
} satisfies Record<string, Parametro>;

/** Texto vindo do registro numa linha só, sem marcações do formato do documento. */
const limpo = (s: string | null | undefined) => (s ?? "").replace(/\*\*|\[\[|\]\]/g, "").replace(/\s+/g, " ").trim();
const pend = (rotulo: string) => `[[${rotulo}]]`;
const valor = (ctx: ContextoDocumento, id: string, rotulo: string) => limpo(ctx.p[id]) || pend(rotulo);
const empresa = (c: Cliente) => c.razao_social;
const qualificacao = (ctx: ContextoDocumento) =>
  `**${empresa(ctx.cliente)}**, inscrita no CNPJ sob o nº ${ctx.cliente.cnpj ?? pend("CNPJ")}, com sede em ${valor(ctx, "endereco", "endereço da sede")}`;
const localData = (ctx: ContextoDocumento) => `${valor(ctx, "cidade", "cidade/UF")}, ____ de ________________ de ______.`;
const encarregado = (c: Cliente) => c.encarregado_nome ?? pend("nome do encarregado");
const emailEncarregado = (c: Cliente) => c.encarregado_email ?? pend("e-mail do encarregado");

const unicos = (lista: (string | null | undefined)[]) => {
  const vistos = new Map<string, string>();
  for (const s of lista) {
    const t = limpo(s).replace(/[.;,]$/, "");
    if (t && !vistos.has(t.toLowerCase())) vistos.set(t.toLowerCase(), t);
  }
  return [...vistos.values()];
};
const juntar = (itens: string[], max = 25) => {
  const l = itens.slice(0, max);
  const resto = itens.length > max ? ", entre outros" : "";
  if (l.length <= 1) return (l[0] ?? "") + resto;
  return `${l.slice(0, -1).join(", ")} e ${l[l.length - 1]}${resto}`;
};
const minuscula = (s: string) => (/^[A-ZÀ-Ú][a-zà-ú]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

const DIREITOS = [
  "confirmação da existência de tratamento;",
  "acesso aos dados;",
  "correção de dados incompletos, inexatos ou desatualizados;",
  "anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a LGPD;",
  "portabilidade dos dados a outro fornecedor de serviço ou produto, observada a regulamentação da ANPD;",
  "eliminação dos dados tratados com base no consentimento, ressalvadas as hipóteses do art. 16 da LGPD;",
  "informação sobre as entidades públicas e privadas com as quais os dados foram compartilhados;",
  "informação sobre a possibilidade de não fornecer consentimento e sobre as consequências da negativa;",
  "revogação do consentimento;",
  "oposição a tratamento realizado com fundamento em outras hipóteses legais, em caso de descumprimento da LGPD;",
  "revisão de decisões tomadas unicamente com base em tratamento automatizado que afetem seus interesses (art. 20).",
];

const ehConsentimento = (p: Processo) => p.base_legal === "consentimento" || p.base_legal === "art11_consentimento";

// ------------------------------------------------------------- política de privacidade

function politicaPrivacidade(ctx: ContextoDocumento) {
  const c = ctx.cliente;
  const nome = c.nome_fantasia ?? c.razao_social;
  const L: string[] = [];
  L.push(`# Política de privacidade`, "");
  L.push(`## 1. Sobre esta política`);
  L.push(
    `Esta política explica como ${qualificacao(ctx)} (“${nome}”, “nós”), trata os dados pessoais de quem se relaciona conosco, em cumprimento à Lei nº 13.709/2018 – Lei Geral de Proteção de Dados Pessoais (LGPD), em especial ao art. 9º, que garante ao titular acesso facilitado às informações sobre o tratamento de seus dados.`,
    "",
    `Para os tratamentos descritos aqui, ${nome} atua como **controladora**, ou seja, é quem toma as decisões sobre o tratamento (art. 5º, VI).`,
    "",
  );

  // Dados, finalidades e bases legais por categoria de titular
  L.push(`## 2. Quais dados tratamos, para quê e com qual base legal`);
  const grupos = new Map<string, Processo[]>();
  for (const p of ctx.processos) for (const cat of p.categorias_titulares.length ? unicos(p.categorias_titulares) : ["Outros titulares"]) {
    grupos.set(cat, [...(grupos.get(cat) ?? []), p]);
  }
  if (grupos.size === 0) {
    L.push(pend("Liste aqui, por categoria de titular, os dados tratados, as finalidades e as bases legais. O registro das operações deste cliente ainda está vazio."), "");
  } else {
    L.push("Tratamos apenas os dados necessários para cada finalidade (art. 6º, III). A seguir, o resumo por categoria de pessoa.", "");
    for (const [cat, ps] of [...grupos].sort((a, b) => b[1].length - a[1].length)) {
      L.push(`### ${cat}`);
      L.push(`- **Dados tratados:** ${juntar(unicos(ps.flatMap((p) => p.dados_pessoais)), 30)}.`);
      L.push(`- **Finalidades:** ${juntar(unicos(ps.map((p) => p.finalidade)).map(minuscula), 15)}.`);
      const bases = unicos(ps.map((p) => `${rotuloBaseLegal(p.base_legal).toLowerCase()} (${artigoBaseLegal(p.base_legal)})`));
      L.push(`- **Bases legais:** ${juntar(bases)}.`);
      if (ps.some((p) => p.dados_sensiveis))
        L.push(`- **Dados pessoais sensíveis:** sim. São tratados apenas nas hipóteses do art. 11 da LGPD e com acesso restrito.`);
      L.push("");
    }
  }
  if (ctx.processos.some(ehConsentimento))
    L.push(
      "Quando o tratamento depende do seu consentimento, ele é pedido de forma destacada e para finalidade específica. Você pode revogá-lo a qualquer momento, sem custo, pelos canais indicados no item 8 (art. 8º, § 5º).",
      "",
    );

  // Uso compartilhado
  L.push(`## 3. Com quem compartilhamos`);
  const destinos = unicos([...ctx.compartilhamentos.map((x) => x.destino), ...ctx.processos.map((p) => p.compartilhamento)]);
  if (destinos.length)
    L.push(
      `Compartilhamos dados pessoais somente quando necessário para as finalidades acima ou por exigência legal (art. 9º, V). Os principais destinatários são: ${juntar(destinos, 30)}.`,
      "",
    );
  else L.push(pend("Informe as categorias de destinatários com quem os dados são compartilhados (órgãos públicos, bancos, operadoras de benefícios, contabilidade etc.)."), "");
  L.push(
    "Os fornecedores que tratam dados em nosso nome (operadores) só podem usá-los conforme nossas instruções e estão sujeitos a cláusulas contratuais de proteção de dados (art. 39).",
    "",
  );

  // Transferência internacional
  const fora = unicos([
    ...ctx.sistemas.filter((s) => s.localizacao && !/^\s*brasil\s*$/i.test(s.localizacao)).map((s) => s.localizacao),
    ...ctx.compartilhamentos.filter((x) => x.internacional).map((x) => x.destino),
  ]);
  if (fora.length || ctx.processos.some((p) => p.transferencia_internacional)) {
    L.push(`## 4. Transferência internacional`);
    L.push(
      `Alguns serviços que utilizamos, como armazenamento em nuvem, podem guardar dados fora do Brasil${fora.length ? ` (${juntar(fora, 10)})` : ""}. Nesses casos, a transferência segue o art. 33 da LGPD e a regulamentação da ANPD, com fornecedores que oferecem garantias de proteção compatíveis com a lei.`,
      "",
    );
  } else {
    L.push(`## 4. Transferência internacional`);
    L.push("Não realizamos transferência internacional de dados pessoais. Se isso mudar, esta política será atualizada antes (art. 33).", "");
  }

  L.push(`## 5. Por quanto tempo guardamos`);
  L.push(
    "Os dados são mantidos pelo tempo necessário para cumprir as finalidades informadas. Depois disso, são eliminados ou anonimizados, salvo quando a conservação for autorizada pelo art. 16 da LGPD, como para cumprir obrigação legal ou regulatória (por exemplo, prazos trabalhistas, previdenciários e fiscais) ou para o exercício regular de direitos.",
    "",
  );

  L.push(`## 6. Como protegemos`);
  L.push(
    "Adotamos medidas de segurança técnicas e administrativas para proteger os dados contra acessos não autorizados e situações acidentais ou ilícitas de destruição, perda, alteração, comunicação ou difusão (art. 46), como controle de acesso por perfil, cópias de segurança, proteção da rede e treinamento das equipes. Usamos a norma ABNT NBR ISO/IEC 27001 como referência.",
    "",
    "Se ocorrer um incidente de segurança que possa acarretar risco ou dano relevante, comunicaremos a ANPD e os titulares afetados, conforme o art. 48 e a regulamentação da ANPD.",
    "",
  );

  L.push(`## 7. Seus direitos`);
  L.push("Você pode solicitar, a qualquer momento e gratuitamente (art. 18):");
  for (const d of DIREITOS) L.push(`- ${d}`);
  L.push("");

  L.push(`## 8. Como falar com o encarregado`);
  L.push(
    `O encarregado pelo tratamento de dados pessoais (art. 41) é ${encarregado(c)}, que pode ser contatado pelo e-mail ${emailEncarregado(c)}. Os requerimentos também podem ser feitos pelo nosso portal do titular: ${ctx.portal}.`,
    "",
    "Responderemos de forma clara e completa em até 15 (quinze) dias a partir do seu requerimento (art. 19, II). Você também pode peticionar à Autoridade Nacional de Proteção de Dados (ANPD).",
    "",
  );

  let n = 9;
  if (ctx.p.site?.trim()) {
    L.push(`## ${n++}. Cookies`);
    L.push(
      `O site ${limpo(ctx.p.site)} usa cookies necessários para funcionar e, com a sua autorização, cookies de desempenho e de marketing. Você pode gerenciar as preferências no aviso de cookies do site ou nas configurações do navegador.`,
      "",
    );
  }
  L.push(`## ${n}. Alterações desta política`);
  L.push(
    "Esta política pode ser atualizada para refletir mudanças nos tratamentos ou na legislação. A versão vigente estará sempre disponível nos nossos canais, com a data da última atualização.",
    "",
    `Última atualização: ${pend("data de publicação")}.`,
  );
  return L.join("\n");
}

// ------------------------------------------------------------- termo de consentimento

function termoConsentimento(ctx: ContextoDocumento) {
  const c = ctx.cliente;
  const ops = ctx.processos.filter(ehConsentimento);
  const L: string[] = [];
  L.push(`# Termo de consentimento para tratamento de dados pessoais`, "");
  L.push(
    `Eu, ${pend("nome do titular")}, inscrito(a) no CPF sob o nº ${pend("CPF")}, na condição de **TITULAR**, autorizo ${qualificacao(ctx)}, na condição de **CONTROLADORA**, a tratar os meus dados pessoais indicados abaixo, nos termos do art. 7º, I${ops.some((p) => p.dados_sensiveis) ? ", e do art. 11, I," : ""} da Lei nº 13.709/2018 (LGPD).`,
    "",
  );
  L.push(`## 1. Dados e finalidades`);
  L.push(
    "Este consentimento vale **somente** para as finalidades abaixo. Os demais tratamentos realizados pela controladora se apoiam em outras bases legais (como execução de contrato ou cumprimento de obrigação legal) e estão descritos na política de privacidade.",
    "",
  );
  if (ops.length === 0) {
    L.push(pend("Nenhuma operação do registro usa a base legal consentimento. Descreva aqui a finalidade específica e os dados, ou reveja se o consentimento é mesmo a base adequada."), "");
  } else
    for (const p of ops) {
      L.push(`- **${limpo(p.nome)}:** ${minuscula(limpo(p.finalidade).replace(/\.$/, ""))}. Dados: ${juntar(unicos(p.dados_pessoais))}.${p.dados_sensiveis ? " Inclui dado pessoal sensível." : ""}`);
    }
  L.push("");
  L.push(`## 2. Uso compartilhado`);
  const destinos = unicos(ops.map((p) => p.compartilhamento));
  L.push(
    destinos.length
      ? `Para as finalidades acima, os dados poderão ser compartilhados com: ${juntar(destinos)}. Outros compartilhamentos dependerão de novo consentimento, salvo nas hipóteses de dispensa previstas na LGPD (art. 7º, § 5º).`
      : "Os dados não serão compartilhados com terceiros para as finalidades acima, salvo quando exigido por lei. Outros compartilhamentos dependerão de novo consentimento (art. 7º, § 5º).",
    "",
  );
  L.push(`## 3. Prazo`);
  L.push(
    "Os dados serão tratados enquanto durar a finalidade ou até a revogação deste consentimento. Depois disso, serão eliminados, salvo nas hipóteses de conservação do art. 16 da LGPD.",
    "",
  );
  L.push(`## 4. Direitos e revogação`);
  L.push(
    `O titular pode, a qualquer momento e sem custo, revogar este consentimento e exercer os direitos do art. 18 da LGPD pelo e-mail ${emailEncarregado(c)} (encarregado: ${encarregado(c)}) ou pelo portal ${ctx.portal}. A revogação não afeta os tratamentos já realizados (art. 8º, § 5º).`,
    "",
    "O titular declara que foi informado de que pode não fornecer o consentimento e das consequências da negativa (art. 18, VIII).",
    "",
  );
  L.push(localData(ctx), "");
  L.push(`>> assinaturas: Titular`);
  return L.join("\n");
}

// ------------------------------------------------------------- confidencialidade

function confidencialidadeColaborador(ctx: ContextoDocumento) {
  const L: string[] = [];
  L.push(`# Termo de confidencialidade e proteção de dados – colaborador`, "");
  L.push(
    `Pelo presente termo, ${qualificacao(ctx)}, doravante **EMPRESA**, e ${pend("nome do colaborador")}, RG ${pend("RG")}, CPF ${pend("CPF")}, ocupante do cargo de ${pend("cargo")}, doravante **COLABORADOR(A)**, ajustam o seguinte:`,
    "",
  );
  L.push(`## 1. Informações confidenciais`);
  L.push(
    "São confidenciais todas as informações a que o(a) COLABORADOR(A) tiver acesso em razão do trabalho, de qualquer natureza ou meio, da EMPRESA, de seus clientes, fornecedores e parceiros, incluindo dados pessoais e dados pessoais sensíveis de colaboradores, clientes e terceiros (art. 5º, I e II, da LGPD) e informações comerciais, técnicas, financeiras e estratégicas.",
    "",
  );
  L.push(`## 2. Compromissos`);
  L.push("O(A) COLABORADOR(A) se compromete a:");
  for (const t of [
    "usar as informações e os dados pessoais apenas para executar suas atividades e conforme as instruções da EMPRESA;",
    "não divulgar, copiar ou repassar informações a terceiros, salvo quando previsto nos processos de trabalho ou autorizado por escrito;",
    "não armazenar dados da EMPRESA em equipamentos, contas de e-mail, aplicativos ou serviços de nuvem pessoais;",
    "manter sigilo de senhas e meios de autenticação, que são pessoais e intransferíveis;",
    "comunicar imediatamente ao gestor ou ao encarregado qualquer suspeita de incidente de segurança, como perda de equipamento, envio por engano ou acesso indevido (art. 48);",
    "devolver ou eliminar, ao fim do vínculo, todos os documentos e arquivos da EMPRESA em seu poder;",
    "conhecer e cumprir a política de privacidade, a política de segurança da informação e os demais procedimentos internos.",
  ])
    L.push(`- ${t}`);
  L.push("");
  L.push(`## 3. Vigência`);
  L.push("As obrigações deste termo valem durante o vínculo e permanecem após o seu término, enquanto as informações mantiverem caráter confidencial.", "");
  L.push(`## 4. Descumprimento`);
  L.push(
    "O descumprimento sujeita o(a) COLABORADOR(A) às medidas disciplinares cabíveis, à reparação de perdas e danos e às sanções civis e penais aplicáveis.",
    "",
  );
  L.push(`## 5. Foro`);
  L.push(`Fica eleito o foro da comarca de ${valor(ctx, "cidade", "cidade/UF")}.`, "");
  L.push(localData(ctx), "");
  L.push(`>> assinaturas: ${empresa(ctx.cliente)} | Colaborador(a)`);
  return L.join("\n");
}

function confidencialidadeTerceiros(ctx: ContextoDocumento) {
  const L: string[] = [];
  L.push(`# Acordo de confidencialidade`, "");
  L.push(
    `Este acordo é celebrado entre ${qualificacao(ctx)}, doravante **PARTE REVELADORA**, e ${pend("razão social do terceiro")}, inscrita no CNPJ sob o nº ${pend("CNPJ do terceiro")}, doravante **PARTE RECEPTORA**, com o objetivo de proteger as informações compartilhadas em razão de ${pend("objeto da relação entre as partes")}.`,
    "",
  );
  L.push(`## 1. Informações confidenciais`);
  L.push(
    "Consideram-se confidenciais todas as informações reveladas pela PARTE REVELADORA, em qualquer forma ou meio, incluindo:",
  );
  for (const t of [
    "informações comerciais, financeiras e estratégicas, inclusive sobre clientes e fornecedores;",
    "informações técnicas, como projetos, especificações, processos, métodos de produção e programas de computador;",
    "dados pessoais e dados pessoais sensíveis, nos termos do art. 5º, I e II, da Lei nº 13.709/2018 (LGPD).",
  ])
    L.push(`- ${t}`);
  L.push("");
  L.push(`## 2. Exceções`);
  L.push("Não são confidenciais as informações que, comprovadamente:");
  for (const t of [
    "já eram de domínio público ou se tornaram públicas sem culpa da PARTE RECEPTORA;",
    "já estavam em posse legítima da PARTE RECEPTORA antes da revelação;",
    "tiverem de ser reveladas por ordem judicial ou exigência legal, hipótese em que a PARTE RECEPTORA avisará previamente a PARTE REVELADORA, quando permitido.",
  ])
    L.push(`- ${t}`);
  L.push("As exceções não se aplicam a dados pessoais, que seguem protegidos pela LGPD em qualquer caso.", "");
  L.push(`## 3. Obrigações`);
  L.push("A PARTE RECEPTORA se obriga a:");
  for (const t of [
    "usar as informações apenas para a finalidade deste acordo;",
    "restringir o acesso às pessoas que precisem conhecê-las, que deverão estar sujeitas a dever de sigilo equivalente;",
    "adotar medidas de segurança técnicas e administrativas adequadas para proteger as informações (art. 46 da LGPD);",
    "comunicar a PARTE REVELADORA em até 24 (vinte e quatro) horas sobre qualquer acesso não autorizado ou incidente envolvendo as informações (art. 48);",
    "devolver ou eliminar as informações ao fim da relação ou quando solicitado, confirmando por escrito.",
  ])
    L.push(`- ${t}`);
  L.push("");
  L.push(`## 4. Dados pessoais`);
  L.push(
    "Se a relação envolver o tratamento de dados pessoais em nome da PARTE REVELADORA, a PARTE RECEPTORA atuará como operadora e seguirá as instruções da PARTE REVELADORA (art. 39), nos termos do aditivo de proteção de dados que integra o contrato entre as partes.",
    "",
  );
  L.push(`## 5. Vigência`);
  L.push(`As obrigações deste acordo vigoram ${valor(ctx, "vigencia", "prazo de vigência")}.`, "");
  L.push(`## 6. Descumprimento`);
  L.push("A parte que descumprir este acordo responderá pelas perdas e danos causados, sem prejuízo das sanções civis e penais aplicáveis.", "");
  L.push(`## 7. Foro`);
  L.push(`Fica eleito o foro da comarca de ${valor(ctx, "cidade", "cidade/UF")}.`, "");
  L.push(localData(ctx), "");
  L.push(`>> assinaturas: ${empresa(ctx.cliente)} | Parte receptora`);
  return L.join("\n");
}

// ------------------------------------------------------------- cláusula contratual

function clausulaContratual(ctx: ContextoDocumento) {
  const horas = ctx.p.horas?.trim() || "24";
  const L: string[] = [];
  L.push(`# Cláusula de proteção de dados pessoais`, "");
  L.push(
    "Para inserir em contratos em que as partes troquem dados pessoais. Quando a outra parte tratar dados em nome do cliente (operador), use também o aditivo de proteção de dados da gestão de operadores.",
    "",
  );
  L.push(`## Cláusula ${pend("nº")} – Proteção de dados pessoais`);
  for (const [i, t] of [
    "As partes se obrigam a cumprir a Lei nº 13.709/2018 (LGPD) em todas as atividades relacionadas a este contrato e a tratar os dados pessoais recebidos apenas para executá-lo.",
    "Cada parte declara ter base legal adequada (arts. 7º e 11 da LGPD) para os dados pessoais que fornecer à outra e ter informado os titulares sobre esse uso compartilhado.",
    "As partes tratarão apenas os dados pessoais necessários, de modo compatível com as finalidades deste contrato, e restringirão o acesso às pessoas que precisem deles, sujeitas a dever de sigilo.",
    "Os dados serão conservados somente pelo período necessário à execução do contrato ou ao cumprimento de obrigação legal ou regulatória (art. 16), e depois eliminados.",
    "Cada parte adotará medidas de segurança técnicas e administrativas aptas a proteger os dados contra acessos não autorizados e situações acidentais ou ilícitas de destruição, perda, alteração, comunicação ou difusão (art. 46).",
    `A parte que identificar incidente de segurança envolvendo dados pessoais relacionados a este contrato comunicará a outra em até ${horas} (${horas === "24" ? "vinte e quatro" : horas === "48" ? "quarenta e oito" : horas === "72" ? "setenta e duas" : pend("por extenso")}) horas, com as informações disponíveis, e colaborará na apuração e na comunicação à ANPD e aos titulares, quando cabível (art. 48).`,
    "As partes cooperarão para atender aos requerimentos dos titulares (art. 18) dentro dos prazos legais.",
    "Não haverá transferência internacional de dados pessoais sem prévio acordo por escrito e sem observância do art. 33 da LGPD.",
    "A parte que der causa a dano decorrente de violação da legislação de proteção de dados responderá na forma dos arts. 42 a 45 da LGPD.",
    "As partes declaram conhecer a política de privacidade e a política de segurança da informação da outra parte, quando aplicáveis.",
  ].entries())
    L.push(`- ${pend("nº")}.${i + 1} ${t}`);
  return L.join("\n");
}

// ------------------------------------------------------------- nomeação do encarregado

function nomeacaoEncarregado(ctx: ContextoDocumento) {
  const c = ctx.cliente;
  const L: string[] = [];
  L.push(`# Ato de indicação do encarregado pelo tratamento de dados pessoais`, "");
  L.push(
    `${qualificacao(ctx)}, por seu representante legal, ${valor(ctx, "representante", "nome e cargo do representante")}, **indica** ${encarregado(c)} como encarregado pelo tratamento de dados pessoais, nos termos do art. 41 da Lei nº 13.709/2018 (LGPD) e da regulamentação da ANPD.`,
    "",
  );
  L.push(`## 1. Atribuições`);
  L.push("Cabe ao encarregado, entre outras atividades (art. 41, § 2º):");
  for (const t of [
    "aceitar reclamações e comunicações dos titulares, prestar esclarecimentos e adotar providências;",
    "receber comunicações da Autoridade Nacional de Proteção de Dados (ANPD) e adotar providências;",
    "orientar os colaboradores e os contratados sobre as práticas a serem tomadas em relação à proteção de dados pessoais;",
    "apoiar a manutenção do registro das operações de tratamento, a avaliação de riscos e a resposta a incidentes de segurança;",
    "executar as demais atribuições determinadas pela empresa ou estabelecidas em normas complementares.",
  ])
    L.push(`- ${t}`);
  L.push("");
  L.push(`## 2. Condições`);
  L.push(
    "A empresa assegura ao encarregado autonomia técnica, acesso às informações e aos responsáveis pelas áreas, e os recursos necessários ao exercício da função, sem conflito de interesse com outras atividades que exerça.",
    "",
  );
  L.push(`## 3. Divulgação`);
  L.push(
    `A identidade e as informações de contato do encarregado serão divulgadas publicamente, de forma clara e objetiva, no site e nos canais de atendimento da empresa (art. 41, § 1º): ${encarregado(c)} – ${emailEncarregado(c)} – ${ctx.portal}.`,
    "",
  );
  L.push(localData(ctx), "");
  L.push(`>> assinaturas: ${empresa(c)} | ${c.encarregado_nome ?? "Encarregado"} (ciente)`);
  return L.join("\n");
}

// ------------------------------------------------------------- programa de governança

function programaGovernanca(ctx: ContextoDocumento) {
  const c = ctx.cliente;
  const nome = c.nome_fantasia ?? c.razao_social;
  const categorias = unicos(ctx.processos.flatMap((p) => p.categorias_titulares));
  const areas = unicos(ctx.processos.map((p) => p.area));
  const sensiveis = ctx.processos.filter((p) => p.dados_sensiveis).length;
  const comite = (ctx.p.comite ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  const L: string[] = [];
  L.push(`# Programa de governança em privacidade`, "");
  L.push(`## 1. Introdução`);
  L.push(
    `Este documento descreve como ${empresa(c)} organiza a proteção de dados pessoais, em atendimento ao art. 50 da Lei nº 13.709/2018 (LGPD), que trata das regras de boas práticas e de governança. Ele reúne as responsabilidades, os processos e os controles do programa; os detalhes de cada processo ficam em políticas e procedimentos próprios.`,
    "",
  );
  L.push(`## 2. Objetivo`);
  L.push(
    "Demonstrar o comprometimento da empresa com a proteção dos dados pessoais, estabelecer como os riscos são identificados e tratados e garantir que o programa seja acompanhado e melhorado de forma contínua (art. 50, § 2º, I).",
    "",
  );
  L.push(`## 3. Definições`);
  for (const t of [
    "**Dado pessoal:** informação relacionada a pessoa natural identificada ou identificável (art. 5º, I).",
    "**Dado pessoal sensível:** dado sobre origem racial ou étnica, convicção religiosa, opinião política, filiação sindical, saúde, vida sexual, dado genético ou biométrico (art. 5º, II).",
    "**Titular:** pessoa natural a quem se referem os dados (art. 5º, V).",
    "**Controlador:** quem toma as decisões sobre o tratamento (art. 5º, VI). **Operador:** quem trata dados em nome do controlador (art. 5º, VII).",
    "**Encarregado:** pessoa indicada para ser o canal de comunicação entre o controlador, os titulares e a ANPD (art. 5º, VIII).",
    "**Alta direção:** pessoa ou grupo que dirige e controla a empresa no nível mais alto.",
    "**Parte interessada:** pessoa ou organização que pode afetar, ser afetada ou se perceber afetada por uma decisão ou atividade.",
  ])
    L.push(`- ${t}`);
  L.push("");
  L.push(`## 4. Responsabilidades`);
  L.push(
    `A alta direção responde pela implantação e pela conformidade do programa, provendo recursos, acompanhando resultados e aprovando as políticas. O encarregado é ${encarregado(c)} (${emailEncarregado(c)}).`,
    "",
  );
  if (comite.length) {
    L.push("O encarregado é apoiado por um comitê de privacidade, composto por:");
    for (const m of comite) L.push(`- ${m}`);
    L.push("");
  } else L.push(pend("Se houver comitê de privacidade, liste os membros e seus cargos (preencha o campo Comitê ao gerar o documento)."), "");
  L.push("Os gestores de cada área são responsáveis pelos tratamentos realizados em sua área e por manter o registro das operações atualizado.", "");

  L.push(`## 5. Contexto da organização`);
  L.push(
    ctx.processos.length
      ? `${nome} trata dados pessoais em ${ctx.processos.length} operações de tratamento registradas, distribuídas pelas áreas ${juntar(areas, 15)}. Os titulares envolvidos são: ${juntar(categorias.map(minuscula), 15)}.${sensiveis ? ` ${sensiveis} operações envolvem dados pessoais sensíveis.` : ""} Estão mapeados ${ctx.sistemas.length} sistemas e ${ctx.fornecedores.length} operadores.`
      : pend("Descreva as atividades da empresa, as áreas que tratam dados e as categorias de titulares. O registro das operações ainda está vazio."),
    "",
    "As partes interessadas consideradas são: titulares (colaboradores, clientes, candidatos, fornecedores e visitantes), sócios e alta direção, operadores, órgãos públicos e a ANPD.",
    "",
  );

  L.push(`## 6. Gestão de riscos`);
  L.push(
    "Cada operação de tratamento, sistema, uso compartilhado e operador é avaliado quanto ao impacto e à probabilidade, em escala de 1 a 5. A pontuação (impacto × probabilidade) define o nível: baixo (até 6), médio (7 a 14) e alto (15 ou mais). Riscos médios e altos geram ações de resposta com responsável e prazo, acompanhadas no plano de ação.",
    "",
    "Quando o tratamento puder gerar alto risco aos titulares, é elaborado o relatório de impacto à proteção de dados pessoais (art. 38).",
    "",
  );

  L.push(`## 7. Apoio`);
  for (const t of [
    "**Conscientização:** colaboradores recebem orientação sobre proteção de dados na integração e em treinamentos periódicos (art. 50, § 2º, I, g).",
    "**Confidencialidade:** colaboradores e terceiros com acesso a dados assinam termo ou acordo de confidencialidade.",
    "**Comunicação:** a política de privacidade e o canal do encarregado ficam disponíveis aos titulares.",
    "**Informação documentada:** as políticas e os procedimentos do programa são controlados, com versão, aprovação e revisão periódica.",
  ])
    L.push(`- ${t}`);
  L.push("");

  L.push(`## 8. Processos do programa`);
  for (const [t, d] of [
    ["Registro das operações de tratamento (art. 37)", "Mantido por área, com finalidade, base legal, dados, titulares, uso compartilhado, prazo de conservação e risco de cada operação. Revisado ao menos uma vez por ano e sempre que surgir novo tratamento."],
    ["Privacidade desde a concepção (art. 46, § 2º)", "Novos projetos, sistemas e fornecedores passam por avaliação de privacidade antes de entrar em operação."],
    ["Requerimentos de titulares (art. 18)", "Recebidos pelo encarregado ou pelo portal do titular, registrados com protocolo e respondidos em até 15 dias."],
    ["Gestão de operadores (art. 39)", "Operadores são avaliados antes da contratação e periodicamente, e assinam aditivo contratual de proteção de dados."],
    ["Medidas de segurança (art. 46)", "Os sistemas que armazenam dados pessoais são avaliados com base nos controles da ABNT NBR ISO/IEC 27001, e as lacunas entram no plano de ação."],
    ["Incidentes de segurança (art. 48)", "Todo incidente é registrado, avaliado quanto ao risco aos titulares e, quando cabível, comunicado à ANPD e aos titulares no prazo da regulamentação (3 dias úteis)."],
    ["Eliminação de dados (art. 16)", "Encerrada a finalidade e o prazo de conservação, os dados são eliminados ou anonimizados de forma segura."],
  ])
    L.push(`### ${t}`, d, "");

  L.push(`## 9. Avaliação do desempenho`);
  L.push(
    `O programa é acompanhado por indicadores, como requerimentos atendidos no prazo, incidentes registrados, ações do plano concluídas e colaboradores treinados. A alta direção faz a análise crítica do programa ${valor(ctx, "analise", "periodicidade da análise crítica")}, e são realizadas verificações internas de conformidade.`,
    "",
  );
  L.push(`## 10. Melhoria`);
  L.push(
    "Não conformidades, incidentes e resultados de verificações geram ações corretivas, com análise de causa, responsável e prazo. A eficácia das ações é verificada antes do encerramento.",
    "",
  );
  L.push(`## 11. Aprovação`);
  L.push("Este programa é aprovado pela alta direção e revisado ao menos uma vez por ano. O histórico de versões é mantido na biblioteca de documentos.", "");
  L.push(`>> assinaturas: Alta direção | Encarregado`);
  return L.join("\n");
}

// ------------------------------------------------------------- catálogo

export const MODELOS_DOCUMENTO: ModeloDocumento[] = [
  {
    id: "politica-privacidade",
    nome: "Política de privacidade",
    categoria: "Políticas",
    referencia: "arts. 9º e 50",
    descricao: "Informa aos titulares quais dados são tratados, para quê, com qual base legal, com quem são compartilhados e como exercer seus direitos.",
    usaRegistro: true,
    revisaoMeses: 12,
    parametros: [P.endereco, P.site],
    gerar: politicaPrivacidade,
  },
  {
    id: "termo-consentimento",
    nome: "Termo de consentimento",
    categoria: "Termos e acordos",
    referencia: "arts. 7º, I, 8º e 11, I",
    descricao: "Coleta o consentimento só para as operações do registro cuja base legal é o consentimento, com finalidade específica e forma de revogação.",
    usaRegistro: true,
    revisaoMeses: 12,
    parametros: [P.endereco, P.cidade],
    gerar: termoConsentimento,
  },
  {
    id: "confidencialidade-colaborador",
    nome: "Termo de confidencialidade – colaborador",
    categoria: "Termos e acordos",
    referencia: "arts. 46 e 47",
    descricao: "Compromisso de sigilo e de uso adequado dos dados pessoais assinado por quem trabalha na empresa.",
    revisaoMeses: 24,
    parametros: [P.endereco, P.cidade],
    gerar: confidencialidadeColaborador,
  },
  {
    id: "confidencialidade-terceiros",
    nome: "Acordo de confidencialidade – terceiros",
    categoria: "Termos e acordos",
    referencia: "arts. 46 e 47",
    descricao: "Acordo de sigilo com fornecedores, parceiros e prestadores que recebem informações da empresa.",
    revisaoMeses: 24,
    parametros: [
      P.endereco,
      P.cidade,
      { id: "vigencia", rotulo: "Vigência das obrigações", padrao: "durante a relação entre as partes e por 5 (cinco) anos após o seu término" },
    ],
    gerar: confidencialidadeTerceiros,
  },
  {
    id: "clausula-contratual",
    nome: "Cláusula contratual de proteção de dados",
    categoria: "Termos e acordos",
    referencia: "arts. 7º, 33, 39, 46 e 48",
    descricao: "Cláusula para inserir em contratos com troca de dados pessoais. Para operadores, use também o aditivo da gestão de operadores.",
    revisaoMeses: 24,
    parametros: [{ id: "horas", rotulo: "Prazo para comunicar incidentes (horas)", padrao: "24" }],
    gerar: clausulaContratual,
  },
  {
    id: "indicacao-encarregado",
    nome: "Ato de indicação do encarregado",
    categoria: "Governança",
    referencia: "art. 41",
    descricao: "Formaliza a indicação do encarregado, suas atribuições e a divulgação do contato aos titulares.",
    revisaoMeses: 24,
    parametros: [P.endereco, P.cidade, P.representante],
    gerar: nomeacaoEncarregado,
  },
  {
    id: "programa-governanca",
    nome: "Programa de governança em privacidade",
    categoria: "Governança",
    referencia: "art. 50, § 2º",
    descricao: "Documento principal do programa: responsabilidades, contexto, gestão de riscos e processos de proteção de dados da empresa.",
    usaRegistro: true,
    revisaoMeses: 12,
    parametros: [
      { id: "comite", rotulo: "Comitê de privacidade", ajuda: "Um membro por linha, com o cargo. Deixe em branco se não houver.", tipo: "area" },
      { id: "analise", rotulo: "Periodicidade da análise crítica", padrao: "uma vez por ano" },
    ],
    gerar: programaGovernanca,
  },
];

export const modeloDocumento = (id: string) => MODELOS_DOCUMENTO.find((m) => m.id === id);

