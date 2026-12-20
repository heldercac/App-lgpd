// Relatório de impacto à proteção de dados pessoais (LGPD, art. 5º, XVII, e art. 38).
// O art. 38, parágrafo único, pede no mínimo: os tipos de dados coletados, a metodologia de coleta,
// a metodologia de garantia da segurança e a análise do controlador sobre medidas, salvaguardas e
// mecanismos de mitigação de risco. Os critérios de alto risco seguem o art. 4º da Res. CD/ANPD nº 2/2022
// (ao menos um critério geral e um específico). Estrutura e textos são próprios.
import { pontuacao, nivelDoRisco } from "./risco";
import { CONTROLES, resumirControles } from "./controles";
import { artigoBaseLegal, rotuloBaseLegal } from "./lgpd";
import type { Cliente, Compartilhamento, Fornecedor, Processo, RelatorioImpacto, Risco, RiscoImpacto, Sistema } from "./tipos";

export const MESES_REVISAO_IMPACTO = 12;

export const CRITERIOS_ALTO_RISCO = [
  { id: "larga_escala", grupo: "geral", rotulo: "Tratamento em larga escala", ajuda: "Muitos titulares, grande volume de dados, longa duração, alta frequência ou grande extensão geográfica." },
  { id: "afeta_direitos", grupo: "geral", rotulo: "Pode afetar significativamente interesses e direitos fundamentais", ajuda: "Pode impedir o exercício de direitos, o acesso a serviços ou causar dano material ou moral, discriminação, violação à integridade física ou à imagem." },
  { id: "tecnologia", grupo: "especifico", rotulo: "Uso de tecnologia emergente ou inovadora", ajuda: "Biometria, reconhecimento facial, inteligência artificial, internet das coisas." },
  { id: "vigilancia", grupo: "especifico", rotulo: "Vigilância ou controle de zonas acessíveis ao público", ajuda: "Câmeras em portaria, recepção, loja, estacionamento ou via pública." },
  { id: "automatizada", grupo: "especifico", rotulo: "Decisões unicamente automatizadas, inclusive perfis", ajuda: "Perfil pessoal, profissional, de consumo ou de crédito definido por sistema, sem revisão humana (art. 20)." },
  { id: "sensiveis", grupo: "especifico", rotulo: "Dados sensíveis ou de crianças, adolescentes ou idosos", ajuda: "Saúde, biometria, origem racial, religião, opinião política, vida sexual, genética, filiação sindical (art. 5º, II) ou titulares vulneráveis." },
] as const;

export type CriterioAltoRisco = (typeof CRITERIOS_ALTO_RISCO)[number]["id"];

export const MOTIVOS_IMPACTO = [
  { id: "alto_risco", rotulo: "Tratamento de alto risco", base: "Res. CD/ANPD nº 2/2022, art. 4º" },
  { id: "legitimo_interesse", rotulo: "Tratamento baseado em legítimo interesse", base: "art. 10, § 3º" },
  { id: "sensiveis", rotulo: "Tratamento de dados pessoais sensíveis", base: "art. 38" },
  { id: "anpd", rotulo: "Solicitação da ANPD", base: "art. 38" },
  { id: "programa", rotulo: "Decisão do controlador (programa de governança)", base: "art. 50, § 2º, I, d" },
] as const;

/** Catálogo de riscos aos titulares, com a medida que costuma tratar cada um. Texto próprio. */
export const CATALOGO_RISCOS = [
  { id: "acesso", descricao: "Acesso não autorizado aos dados", medida: "Perfis de acesso por função, revisão periódica dos acessos e autenticação forte (art. 46)." },
  { id: "vazamento", descricao: "Vazamento ou divulgação indevida (envio por engano, link público, perda de equipamento)", medida: "Criptografia, envio por canal seguro, bloqueio de mídias removíveis e treinamento da equipe." },
  { id: "perda", descricao: "Perda ou destruição dos dados (falha, ransomware, descarte incorreto)", medida: "Backup testado, cópia fora do ambiente principal e descarte seguro de papel e mídias." },
  { id: "alteracao", descricao: "Alteração indevida ou dados incorretos", medida: "Registro de alterações (logs), conferência na coleta e canal de correção para o titular (art. 18, III)." },
  { id: "excesso", descricao: "Coleta de dados além do necessário para a finalidade", medida: "Revisar formulários e sistemas e manter só os dados necessários (art. 6º, III)." },
  { id: "finalidade", descricao: "Uso dos dados para finalidade diferente da informada", medida: "Regra interna de uso, aviso de privacidade claro e consulta ao encarregado antes de novos usos (art. 6º, I)." },
  { id: "base_legal", descricao: "Hipótese legal inadequada ou consentimento inválido", medida: "Revisar a hipótese legal; havendo consentimento, registrar a prova e permitir a revogação (art. 8º)." },
  { id: "transparencia", descricao: "Titular sem informação clara sobre o tratamento", medida: "Aviso de privacidade no ponto de coleta, com finalidade, compartilhamentos e contato do encarregado (art. 9º)." },
  { id: "direitos", descricao: "Dificuldade para atender os direitos do titular", medida: "Procedimento de atendimento com prazo e localização dos dados nos sistemas (art. 18)." },
  { id: "conservacao", descricao: "Conservação dos dados por mais tempo que o necessário", medida: "Prazo de conservação definido e rotina de eliminação (arts. 15 e 16)." },
  { id: "terceiros", descricao: "Compartilhamento sem garantias com operadores ou outros controladores", medida: "Instrumento contratual com cláusulas de proteção de dados e verificação periódica do terceiro (arts. 39 e 42)." },
  { id: "internacional", descricao: "Transferência internacional sem as garantias exigidas", medida: "Enquadrar a transferência numa hipótese do art. 33, de preferência com as cláusulas-padrão da ANPD." },
  { id: "discriminacao", descricao: "Uso discriminatório ou abusivo dos dados (dado sensível, perfil, monitoramento)", medida: "Restringir o acesso, separar os dados sensíveis e garantir revisão humana de decisões automatizadas (arts. 6º, IX, e 20)." },
  { id: "reidentificacao", descricao: "Reidentificação de dados pseudonimizados ou anonimizados", medida: "Técnica de anonimização adequada e guarda separada das informações que permitem a reidentificação (art. 13, § 4º)." },
] as const;

export const SITUACOES_IMPACTO = {
  rascunho: { rotulo: "Rascunho", tom: "neutro" },
  em_revisao: { rotulo: "Em revisão", tom: "alerta" },
  aprovado: { rotulo: "Aprovado", tom: "ok" },
} as const;

const norm = (s: string | null | undefined) => (s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const tudo = (p: Processo) => norm([p.nome, p.finalidade, p.descricao, p.infraestrutura, ...p.dados_pessoais].join(" "));

// ---------------------------------------------------------------------------------------------
// Triagem: quais operações pedem relatório de impacto

export interface Triagem {
  criterios: { id: CriterioAltoRisco; motivo: string }[];
  /** ao menos um critério geral e um específico */
  altoRisco: boolean;
  legitimoInteresse: boolean;
  indicacao: "alto_risco" | "recomendado" | "nao_indicado";
}

/** Critérios sugeridos a partir do registro da operação. É sugestão: o encarregado confirma no relatório. */
export function triar(p: Processo): Triagem {
  const t = tudo(p);
  const titulares = norm(p.categorias_titulares.join(" "));
  const VULNERAVEIS = /\b(criancas?|adolescentes?|idos[oa]s?|menores|menor de idade|alunos?|estudantes?|pacientes? pediatricos?)\b/;
  const vulneraveis = VULNERAVEIS.test(titulares) || VULNERAVEIS.test(t);
  const c: Triagem["criterios"] = [];
  if (p.volume === "1.001 a 20.000" || p.volume === "> 20.000") c.push({ id: "larga_escala", motivo: `Volume informado: ${p.volume} titulares` });
  if (p.dados_sensiveis || vulneraveis || p.risco === "alto" || /localizac|geolocaliz|rastreament|biometr/.test(t))
    c.push({
      id: "afeta_direitos",
      motivo: p.dados_sensiveis ? "Trata dado pessoal sensível" : vulneraveis ? "Envolve titulares vulneráveis" : p.risco === "alto" ? "Risco alto no registro" : "Monitoramento ou localização do titular",
    });
  if (/biometr|reconhecimento facial|inteligencia artificial|\bia\b|machine learning|iot|internet das coisas/.test(t)) c.push({ id: "tecnologia", motivo: "Tecnologia emergente citada no registro" });
  if (/cftv|camera|videomonit|imagem/.test(t) && /visitant|client|public|prestador/.test(titulares)) c.push({ id: "vigilancia", motivo: "Imagens de pessoas em área de acesso público" });
  if (/perfil|score|automatizad|analise de credito|pontuacao/.test(t)) c.push({ id: "automatizada", motivo: "Perfil ou decisão automatizada citada no registro" });
  if (p.dados_sensiveis || vulneraveis) c.push({ id: "sensiveis", motivo: p.dados_sensiveis ? "Dado pessoal sensível" : "Titulares vulneráveis" });
  const grupo = (id: string) => CRITERIOS_ALTO_RISCO.find((x) => x.id === id)!.grupo;
  const altoRisco = c.some((x) => grupo(x.id) === "geral") && c.some((x) => grupo(x.id) === "especifico");
  const legitimoInteresse = p.base_legal === "legitimo_interesse";
  const indicacao = altoRisco ? "alto_risco" : legitimoInteresse || p.dados_sensiveis || c.length > 0 ? "recomendado" : "nao_indicado";
  return { criterios: c, altoRisco, legitimoInteresse, indicacao };
}

export const INDICACOES = {
  alto_risco: { rotulo: "Alto risco provável", tom: "perigo" },
  recomendado: { rotulo: "Recomendado", tom: "alerta" },
  nao_indicado: { rotulo: "Não indicado", tom: "neutro" },
} as const;

export const ehAltoRisco = (criterios: string[]) => {
  const g = (grupo: string) => CRITERIOS_ALTO_RISCO.some((c) => c.grupo === grupo && criterios.includes(c.id));
  return g("geral") && g("especifico");
};

// ---------------------------------------------------------------------------------------------
// Rascunho montado com o registro das operações

export interface FontesImpacto {
  cliente: Cliente;
  processos: Processo[];
  sistemas: Sistema[];
  fornecedores: Fornecedor[];
  compartilhamentos: Compartilhamento[];
}

const unicos = (xs: (string | null | undefined)[]) => [...new Set(xs.map((x) => (x ?? "").trim()).filter(Boolean))];
const listaTexto = (xs: string[]) => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} e ${xs[xs.length - 1]}`);
const frase = (s: string) => (s.endsWith(".") ? s : `${s}.`);
let seq = 0;
export const novoIdRisco = () => `r${Date.now().toString(36)}${(seq++).toString(36)}`;

export function riscoDoCatalogo(id: string, extra: Partial<RiscoImpacto> = {}): RiscoImpacto {
  const c = CATALOGO_RISCOS.find((x) => x.id === id);
  return {
    id: novoIdRisco(),
    origem: c ? c.id : "livre",
    descricao: c?.descricao ?? "",
    causa: null,
    impacto: null,
    probabilidade: null,
    medidas: c?.medida ?? null,
    medidas_situacao: "planejadas",
    impacto_residual: null,
    probabilidade_residual: null,
    responsavel: null,
    prazo: null,
    ...extra,
  };
}

export function rascunhoInicial(f: FontesImpacto): Omit<RelatorioImpacto, "id" | "cliente_id" | "titulo" | "codigo" | "processo_ids" | "situacao" | "versao" | "aprovado_em" | "aprovado_por" | "proxima_revisao" | "versoes" | "acao_ids" | "criado_em" | "atualizado_em"> {
  const ps = f.processos;
  const ids = new Set(ps.map((p) => p.id));
  const sistemas = f.sistemas.filter((s) => ps.some((p) => p.sistema_ids?.includes(s.id)));
  const terceiros = f.fornecedores.filter((o) => ps.some((p) => p.fornecedor_ids?.includes(o.id)));
  const usos = f.compartilhamentos.filter((c) => c.processo_id && ids.has(c.processo_id));
  const triagens = ps.map(triar);
  const criterios = unicos(triagens.flatMap((t) => t.criterios.map((c) => c.id)));
  const sensiveis = ps.some((p) => p.dados_sensiveis);
  const motivos = unicos([
    ehAltoRisco(criterios) ? "alto_risco" : null,
    ps.some((p) => p.base_legal === "legitimo_interesse") ? "legitimo_interesse" : null,
    sensiveis ? "sensiveis" : null,
  ]);
  if (!motivos.length) motivos.push("programa");

  const natureza = [
    ...ps.map((p) =>
      [
        `**${p.nome}** (${p.area}).`,
        p.tratamentos?.length ? `Operações realizadas: ${listaTexto(p.tratamentos.map((x) => x.toLowerCase()))}.` : "",
        p.quando_coleta || p.onde_coleta ? `Coleta: ${[p.quando_coleta, p.onde_coleta].filter(Boolean).join(", ").toLowerCase()}.` : "Coleta: [[como e onde os dados são coletados]].",
        p.meio ? `Meio: ${p.meio.toLowerCase()}.` : "",
        p.frequencia ? `Frequência: ${p.frequencia.toLowerCase()}.` : "",
      ]
        .filter(Boolean)
        .join(" "),
    ),
    sistemas.length ? `Sistemas utilizados: ${listaTexto(sistemas.map((s) => (s.hospedagem ? `${s.nome} (${s.hospedagem.toLowerCase()})` : s.nome)))}.` : "Sistemas utilizados: [[sistemas e arquivos onde os dados ficam]].",
    terceiros.length
      ? `Terceiros que recebem os dados: ${listaTexto(terceiros.map((o) => `${o.nome} (${(o.papel ?? "operador").replace("_", " ")})`))}.`
      : "",
    usos.length ? `Uso compartilhado: ${listaTexto(usos.map((u) => `${u.destino}${u.metodo ? ` (${u.metodo})` : ""}`))}.` : "",
    `Eliminação: ${listaTexto(unicos(ps.map((p) => p.retencao))) || "[[prazo e forma de eliminação]]"}.`,
  ].join("\n\n");

  const escopo = [
    `Titulares: ${listaTexto(unicos(ps.flatMap((p) => p.categorias_titulares)).map((x) => x.toLowerCase())) || "[[categorias de titulares]]"}.`,
    `Dados pessoais: ${listaTexto(unicos(ps.flatMap((p) => p.dados_pessoais))) || "[[dados tratados]]"}.`,
    sensiveis ? `Dados pessoais sensíveis: sim, em ${listaTexto(ps.filter((p) => p.dados_sensiveis).map((p) => p.nome))}.` : "Dados pessoais sensíveis: não.",
    `Volume aproximado: ${listaTexto(unicos(ps.map((p) => p.volume))) || "[[número de titulares]]"}.`,
    `Prazo de conservação: ${listaTexto(unicos(ps.map((p) => p.retencao))) || "[[prazo de conservação]]"}.`,
    ps.some((p) => p.transferencia_internacional) ? "Há transferência internacional de dados." : "Não há transferência internacional registrada.",
  ].join("\n\n");

  const contexto = [
    `Relação com os titulares: ${listaTexto(unicos(ps.flatMap((p) => p.categorias_titulares)).map((x) => x.toLowerCase()))} de ${f.cliente.nome_fantasia ?? f.cliente.razao_social}.`,
    "Expectativa do titular: [[o titular espera esse uso dos dados? há assimetria de poder, como na relação de emprego?]]",
    triagens.some((t) => t.criterios.length)
      ? `Pontos que elevam o risco: ${listaTexto(unicos(triagens.flatMap((t) => t.criterios.map((c) => c.motivo.toLowerCase()))))}.`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const finalidade = ps.map((p) => `- ${p.nome}: ${frase(p.finalidade)}`).join("\n");

  const necessidade = [
    ...ps.map((p) =>
      [
        `**${p.nome}**: hipótese legal ${rotuloBaseLegal(p.base_legal).toLowerCase()} (${artigoBaseLegal(p.base_legal)}).`,
        p.detalhamento_base ? frase(p.detalhamento_base) : "",
        p.base_retencao ? `Conservação fundamentada em ${p.base_retencao.toLowerCase().replace(/\.$/, "")}.` : "",
        p.precisa_consentimento ? "Depende de consentimento, que precisa ser registrado." : "",
        p.exclusao_possivel === false ? "Os dados não podem ser eliminados a pedido do titular durante o prazo de conservação." : "",
      ]
        .filter(Boolean)
        .join(" "),
    ),
    "Minimização: [[todos os dados coletados são necessários para a finalidade? algum pode deixar de ser coletado?]]",
    "Direitos dos titulares: atendidos pelo canal do encarregado, com prazo controlado no sistema (art. 18).",
  ].join("\n\n");

  const seguranca = sistemas.length
    ? sistemas
        .map((s) => {
          const r = resumirControles(s.controles);
          const atende = Object.entries(s.controles ?? {})
            .filter(([, v]) => v.situacao === "atende")
            .map(([cod, v]) => `${CONTROLES.find((c) => c.codigo === cod)?.titulo ?? cod}${v.descricao ? `: ${v.descricao.replace(/\.$/, "")}` : ""}`)
            .slice(0, 6);
          const falta = Object.entries(s.controles ?? {})
            .filter(([, v]) => v.situacao === "nao" || v.situacao === "parcial")
            .map(([cod]) => CONTROLES.find((c) => c.codigo === cod)?.titulo ?? cod)
            .slice(0, 6);
          return [
            `**${s.nome}**${r.indice != null ? ` · ${r.indice}% das medidas avaliadas atendidas` : " · medidas de segurança ainda não avaliadas"}.`,
            atende.length ? `Adotadas: ${atende.join("; ")}.` : "",
            falta.length ? `Pendentes ou parciais: ${falta.join("; ")}.` : "",
          ]
            .filter(Boolean)
            .join(" ");
        })
        .join("\n\n")
    : "[[medidas de segurança adotadas: controle de acesso, backup, criptografia, registro de acessos, treinamento]]";

  // Riscos sugeridos: o que já está no registro mais o catálogo conforme as características
  const riscos: RiscoImpacto[] = [];
  for (const p of ps)
    if (p.risco_descricao)
      riscos.push(
        riscoDoCatalogo("livre", {
          descricao: p.risco_descricao,
          causa: `Identificado no registro da operação “${p.nome}”.`,
          impacto: p.impacto ?? null,
          probabilidade: p.probabilidade ?? null,
          medidas: p.acao_controle ?? null,
          responsavel: p.acao_responsavel ?? null,
          prazo: p.acao_prazo ?? null,
        }),
      );
  const sugerir = (id: string, causa: string) => {
    if (!riscos.some((r) => r.origem === id)) riscos.push(riscoDoCatalogo(id, { causa }));
  };
  sugerir("acesso", sensiveis ? "Dados sensíveis acessíveis a mais pessoas que o necessário." : "Acesso aos dados sem perfil definido.");
  sugerir("vazamento", "Envio de arquivos e relatórios com dados pessoais.");
  if (sensiveis || criterios.includes("automatizada") || criterios.includes("vigilancia")) sugerir("discriminacao", "Uso dos dados contra o interesse do titular.");
  if (terceiros.length || usos.length) sugerir("terceiros", `Dados enviados a ${listaTexto(unicos([...terceiros.map((o) => o.nome), ...usos.map((u) => u.destino)]))}.`);
  if (ps.some((p) => p.transferencia_internacional)) sugerir("internacional", "Dados armazenados ou acessados fora do Brasil.");
  if (ps.some((p) => !p.retencao || /nao definido/.test(norm(p.retencao)))) sugerir("conservacao", "Prazo de conservação não definido no registro.");
  if (ps.some((p) => p.base_legal === "consentimento" || p.base_legal === "legitimo_interesse")) sugerir("base_legal", "Hipótese legal que exige consentimento válido ou teste de legítimo interesse.");
  sugerir("transparencia", "Titular pode não saber deste tratamento.");

  return {
    motivos,
    criterios,
    natureza,
    escopo,
    contexto,
    finalidade,
    necessidade,
    seguranca,
    partes_consultadas: `Encarregado (${f.cliente.encarregado_nome ?? "[[nome]]"}), responsáveis pelas áreas (${listaTexto(unicos(ps.map((p) => p.responsavel ?? p.area)))}), TI e [[outros consultados]].`,
    riscos,
    conclusao: null,
    parecer_encarregado: null,
  };
}

// ---------------------------------------------------------------------------------------------
// Avaliação dos riscos e pendências para aprovar

export const nivelInerente = (r: RiscoImpacto) => nivelDoRisco(pontuacao(r.impacto, r.probabilidade));
export const nivelResidual = (r: RiscoImpacto) => nivelDoRisco(pontuacao(r.impacto_residual, r.probabilidade_residual));
export const ROTULO_NIVEL: Record<Risco, string> = { baixo: "Baixo", medio: "Médio", alto: "Alto" };

export function resumoRiscosImpacto(riscos: RiscoImpacto[]) {
  const conta = (f: (r: RiscoImpacto) => Risco | null) => ({
    alto: riscos.filter((r) => f(r) === "alto").length,
    medio: riscos.filter((r) => f(r) === "medio").length,
    baixo: riscos.filter((r) => f(r) === "baixo").length,
  });
  return { total: riscos.length, inerente: conta(nivelInerente), residual: conta(nivelResidual), semAvaliacao: riscos.filter((r) => !nivelInerente(r) || !nivelResidual(r)).length };
}

const pendente = (s: string | null | undefined) => !s || !s.trim() || /\[\[[^\]]+\]\]/.test(s);

/** O que falta para aprovar, com base no mínimo do art. 38, parágrafo único. */
export function pendencias(r: RelatorioImpacto): string[] {
  const p: string[] = [];
  if (!r.processo_ids.length) p.push("Ligar o relatório a pelo menos uma operação de tratamento.");
  if (pendente(r.escopo)) p.push("Escopo: completar os tipos de dados coletados e os titulares.");
  if (pendente(r.natureza)) p.push("Natureza: completar a metodologia de coleta e o ciclo de vida dos dados.");
  if (pendente(r.necessidade)) p.push("Necessidade e proporcionalidade: completar a análise de minimização.");
  if (pendente(r.seguranca)) p.push("Medidas de segurança: descrever a metodologia de garantia da segurança.");
  if (!r.riscos.length) p.push("Identificar ao menos um risco.");
  const sem = r.riscos.filter((x) => !nivelInerente(x) || !nivelResidual(x)).length;
  if (sem) p.push(`${sem} ${sem === 1 ? "risco sem" : "riscos sem"} avaliação inerente e residual.`);
  const semMedida = r.riscos.filter((x) => !x.medidas?.trim()).length;
  if (semMedida) p.push(`${semMedida} ${semMedida === 1 ? "risco sem medida" : "riscos sem medida"} de tratamento.`);
  if (pendente(r.conclusao)) p.push("Registrar a conclusão do controlador sobre as medidas e o risco residual.");
  if (pendente(r.parecer_encarregado)) p.push("Registrar o parecer do encarregado.");
  return p;
}

/** Riscos com medida planejada que ainda não viraram ação no plano. */
export const medidasParaPlano = (r: RelatorioImpacto, titulosNoPlano: Set<string>) =>
  r.riscos.filter((x) => x.medidas_situacao === "planejadas" && x.medidas?.trim() && !titulosNoPlano.has(tituloAcao(x)));
export const tituloAcao = (x: RiscoImpacto) => `Relatório de impacto: ${x.medidas!.trim().replace(/\.$/, "")}`;

// ---------------------------------------------------------------------------------------------
// Texto do documento (tela, impressão e Word)

const br = (d: string | null) => (d ? d.slice(0, 10).split("-").reverse().join("/") : "—");
const ou = (s: string | null | undefined, falta: string) => (s && s.trim() ? s.trim() : `[[${falta}]]`);
const notaNivel = (i: number | null, p: number | null) => {
  const pts = pontuacao(i, p);
  return pts ? `${pts} (${ROTULO_NIVEL[nivelDoRisco(pts)!].toLowerCase()})` : "não avaliado";
};

export function textoImpacto(r: RelatorioImpacto, cliente: Cliente, processos: Processo[]): string {
  const ps = processos.filter((p) => r.processo_ids.includes(p.id));
  const l: string[] = [];
  const add = (...x: string[]) => l.push(...x, "");
  add(`# Relatório de impacto à proteção de dados pessoais`);
  add(`**${r.titulo}**${r.codigo ? ` · ${r.codigo}` : ""}`);

  add("## 1. Identificação");
  add(
    `- Controlador: ${cliente.razao_social}${cliente.cnpj ? `, CNPJ ${cliente.cnpj}` : ""}`,
    `- Encarregado: ${cliente.encarregado_nome ?? "[[encarregado]]"}${cliente.encarregado_email ? ` (${cliente.encarregado_email})` : ""}`,
    `- Operações de tratamento: ${ps.map((p) => p.nome).join("; ") || "[[operações]]"}`,
    `- Situação: ${SITUACOES_IMPACTO[r.situacao].rotulo.toLowerCase()}${r.versao ? ` · versão ${r.versao}, aprovada em ${br(r.aprovado_em)}${r.aprovado_por ? ` por ${r.aprovado_por}` : ""}` : ""}`,
    r.proxima_revisao ? `- Próxima revisão: ${br(r.proxima_revisao)}` : "",
  );

  add("## 2. Por que este relatório foi elaborado");
  add(...MOTIVOS_IMPACTO.filter((m) => r.motivos.includes(m.id)).map((m) => `- ${m.rotulo} (${m.base})`));
  const marcados = CRITERIOS_ALTO_RISCO.filter((c) => r.criterios.includes(c.id));
  add(
    marcados.length
      ? `Critérios de alto risco presentes (Res. CD/ANPD nº 2/2022, art. 4º): ${marcados.map((c) => `${c.rotulo.toLowerCase()} (critério ${c.grupo === "geral" ? "geral" : "específico"})`).join("; ")}. ${ehAltoRisco(r.criterios) ? "Há ao menos um critério geral e um específico: o tratamento é de alto risco." : "Não há combinação de critério geral e específico."}`
      : "Nenhum critério de alto risco do art. 4º da Res. CD/ANPD nº 2/2022 foi identificado.",
  );

  add("## 3. Descrição do tratamento");
  add("### Natureza: como os dados são coletados, usados, guardados e eliminados", ou(r.natureza, "natureza do tratamento"));
  add("### Escopo: dados, titulares, volume e prazo", ou(r.escopo, "escopo do tratamento"));
  add("### Contexto", ou(r.contexto, "contexto do tratamento"));
  add("### Finalidade", ou(r.finalidade, "finalidades"));

  add("## 4. Necessidade e proporcionalidade", ou(r.necessidade, "análise de necessidade e proporcionalidade"));
  add("## 5. Partes consultadas", ou(r.partes_consultadas, "quem foi consultado"));
  add("## 6. Medidas de segurança adotadas", ou(r.seguranca, "metodologia de garantia da segurança"));

  add("## 7. Riscos identificados e medidas de tratamento");
  add("Escala 5 × 5 de impacto e probabilidade: até 6 pontos é baixo, de 7 a 14 é médio, 15 ou mais é alto.");
  if (!r.riscos.length) add("[[riscos identificados]]");
  r.riscos.forEach((x, i) => {
    add(
      `### R${i + 1}. ${x.descricao}`,
      ...[
        x.causa ? `- Como pode ocorrer: ${x.causa}` : "",
        `- Risco inerente: ${notaNivel(x.impacto, x.probabilidade)}`,
        `- Medidas ${x.medidas_situacao === "adotadas" ? "adotadas" : "planejadas"}: ${ou(x.medidas, "medidas")}`,
        x.responsavel || x.prazo ? `- Responsável e prazo: ${[x.responsavel, x.prazo && br(x.prazo)].filter(Boolean).join(", ")}` : "",
        `- Risco residual: ${notaNivel(x.impacto_residual, x.probabilidade_residual)}`,
      ].filter(Boolean),
    );
  });

  add("## 8. Conclusão do controlador", ou(r.conclusao, "análise do controlador sobre as medidas, salvaguardas e o risco residual"));
  add("## 9. Parecer do encarregado", ou(r.parecer_encarregado, "parecer do encarregado"));
  add(">> assinaturas: " + [r.aprovado_por ?? "Representante do controlador", cliente.encarregado_nome ?? "Encarregado"].join(" | "));
  return l.filter((x, i, a) => !(x === "" && a[i - 1] === "")).join("\n").trim();
}
