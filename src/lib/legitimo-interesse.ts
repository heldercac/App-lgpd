// Avaliação de legítimo interesse (LGPD, arts. 7º, IX, e 10). A lei pede que o interesse seja legítimo,
// baseado em situação concreta, que só os dados estritamente necessários sejam tratados e que haja
// transparência; os direitos e liberdades fundamentais do titular não podem prevalecer. O teste segue as
// três fases usuais (finalidade, necessidade e balanceamento com salvaguardas), na linha do guia
// orientativo da ANPD sobre legítimo interesse. Perguntas e textos são próprios.
import { triar } from "./impacto";
import { rotuloBaseLegal } from "./lgpd";
import type { AvaliacaoLegitimoInteresse, Cliente, ConclusaoLegitimo, Processo, RespostaLegitimo } from "./tipos";

export const MESES_REVISAO_LEGITIMO = 12;

export interface Pergunta {
  id: string;
  fase: "finalidade" | "necessidade" | "balanceamento";
  texto: string;
  base: string;
  /** resposta que favorece o uso do legítimo interesse */
  esperada: "sim" | "nao";
  /** resposta contrária impede o uso do legítimo interesse */
  impeditiva?: boolean;
  ajuda?: string;
}

export const FASES = [
  { id: "finalidade", titulo: "Finalidade: o interesse é legítimo?", ajuda: "Interesse lícito, concreto e com finalidade definida (arts. 6º, I, e 10, caput e I)." },
  { id: "necessidade", titulo: "Necessidade: o tratamento é necessário?", ajuda: "Só os dados estritamente necessários e sem meio menos intrusivo (arts. 6º, III, e 10, § 1º)." },
  { id: "balanceamento", titulo: "Balanceamento e salvaguardas", ajuda: "Os direitos e liberdades do titular não podem prevalecer sobre o interesse (art. 7º, IX). Transparência e oposição (arts. 10, § 2º, e 18, § 2º)." },
] as const;

export const PERGUNTAS: Pergunta[] = [
  { id: "licito", fase: "finalidade", texto: "O interesse é lícito, sem contrariar lei, regulamento ou contrato?", base: "art. 7º, IX", esperada: "sim", impeditiva: true },
  { id: "concreto", fase: "finalidade", texto: "O interesse decorre de uma situação concreta e atual, e não de uma possibilidade futura?", base: "art. 10, caput", esperada: "sim", impeditiva: true },
  { id: "finalidade", fase: "finalidade", texto: "A finalidade é específica, explícita e foi definida antes do tratamento?", base: "art. 6º, I", esperada: "sim" },
  { id: "beneficio", fase: "finalidade", texto: "O tratamento apoia atividades legítimas do controlador ou protege o titular ou presta serviço que o beneficia?", base: "art. 10, I e II", esperada: "sim" },
  { id: "sensivel", fase: "finalidade", texto: "O tratamento envolve dados pessoais sensíveis?", base: "art. 11", esperada: "nao", impeditiva: true, ajuda: "O art. 11 não prevê o legítimo interesse para dados sensíveis." },
  { id: "minimos", fase: "necessidade", texto: "Só são tratados os dados estritamente necessários para a finalidade?", base: "art. 10, § 1º", esperada: "sim" },
  { id: "menos_intrusivo", fase: "necessidade", texto: "Não há forma menos intrusiva de alcançar a finalidade (menos dados, menos tempo, dados anonimizados)?", base: "art. 6º, III", esperada: "sim" },
  { id: "outra_base", fase: "necessidade", texto: "Outra hipótese legal se aplica melhor (cumprimento de contrato, obrigação legal, exercício de direitos)?", base: "art. 7º", esperada: "nao", ajuda: "Se sim, prefira a outra hipótese: ela costuma dar mais segurança." },
  { id: "expectativa", fase: "balanceamento", texto: "O titular espera razoavelmente esse uso, pela relação que tem com o controlador?", base: "art. 10, II", esperada: "sim" },
  { id: "vulneraveis", fase: "balanceamento", texto: "Há crianças, adolescentes, idosos ou titulares em situação de vulnerabilidade (inclusive relação de emprego)?", base: "art. 14 e Enunciado CD/ANPD nº 1/2023", esperada: "nao", ajuda: "Não impede, mas exige salvaguardas maiores e, para crianças e adolescentes, o melhor interesse deles." },
  { id: "dano", fase: "balanceamento", texto: "O tratamento pode causar dano, discriminação ou restringir direitos do titular?", base: "art. 6º, IX", esperada: "nao" },
  { id: "monitoramento", fase: "balanceamento", texto: "Há monitoramento, formação de perfil ou decisão automatizada?", base: "art. 20", esperada: "nao" },
  { id: "transparencia", fase: "balanceamento", texto: "O titular é informado de forma clara sobre o tratamento e o interesse (aviso de privacidade)?", base: "art. 10, § 2º", esperada: "sim" },
  { id: "oposicao", fase: "balanceamento", texto: "O titular consegue se opor ao tratamento de forma simples?", base: "art. 18, § 2º", esperada: "sim" },
  { id: "seguranca", fase: "balanceamento", texto: "Há medidas de segurança adequadas ao risco do tratamento?", base: "arts. 10, § 3º, e 46", esperada: "sim" },
];

export const ROTULO_RESPOSTA: Record<RespostaLegitimo, string> = { sim: "Sim", parcial: "Em parte", nao: "Não" };

export const CONCLUSOES: Record<ConclusaoLegitimo, { rotulo: string; tom: "ok" | "alerta" | "perigo"; texto: string }> = {
  favoravel: { rotulo: "Favorável", tom: "ok", texto: "O legítimo interesse pode ser usado como hipótese legal deste tratamento." },
  favoravel_salvaguardas: { rotulo: "Favorável com salvaguardas", tom: "alerta", texto: "O legítimo interesse pode ser usado desde que as salvaguardas indicadas sejam implantadas." },
  desfavoravel: { rotulo: "Desfavorável", tom: "perigo", texto: "O legítimo interesse não deve ser usado: troque a hipótese legal ou deixe de realizar o tratamento." },
};

const norm = (s: string | null | undefined) => (s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Respostas sugeridas a partir do registro da operação. */
export function respostasIniciais(p: Processo): AvaliacaoLegitimoInteresse["respostas"] {
  const t = triar(p);
  const tem = (id: string) => t.criterios.some((c) => c.id === id);
  const texto = norm([p.nome, p.finalidade, ...p.dados_pessoais].join(" "));
  const titulares = norm(p.categorias_titulares.join(" "));
  const r: AvaliacaoLegitimoInteresse["respostas"] = Object.fromEntries(PERGUNTAS.map((q) => [q.id, { resposta: null, justificativa: null }]));
  r.sensivel = { resposta: p.dados_sensiveis ? "sim" : "nao", justificativa: p.dados_sensiveis ? "O registro marca dados pessoais sensíveis." : "O registro não marca dados pessoais sensíveis." };
  if (p.finalidade) r.finalidade = { resposta: null, justificativa: `Finalidade registrada: ${p.finalidade.replace(/\.$/, "")}.` };
  const vulneravel = tem("sensiveis") && !p.dados_sensiveis;
  const emprego = /colaborador|empregad|candidat|motorista/.test(titulares);
  r.vulneraveis = {
    resposta: vulneravel || emprego ? "sim" : null,
    justificativa: vulneravel ? "Titulares vulneráveis no registro." : emprego ? "Relação de emprego ou seleção: há assimetria de poder entre as partes." : null,
  };
  const monit = tem("vigilancia") || tem("automatizada") || /localizac|rastreament|monitor|cftv|camera|imagem/.test(texto);
  r.monitoramento = { resposta: monit ? "sim" : null, justificativa: monit ? "O registro indica monitoramento, imagens ou localização." : null };
  if (p.retencao && !/nao definido/.test(norm(p.retencao))) r.minimos = { resposta: null, justificativa: `Prazo de conservação: ${p.retencao}.` };
  return r;
}

export interface Analise {
  respondidas: number;
  total: number;
  impeditivas: { pergunta: Pergunta; resposta: RespostaLegitimo }[];
  atencao: { pergunta: Pergunta; resposta: RespostaLegitimo }[];
  sugestao: ConclusaoLegitimo | null;
}

/** Resultado sugerido: impeditiva contrária → desfavorável; pontos de atenção → com salvaguardas. */
export function analisar(a: Pick<AvaliacaoLegitimoInteresse, "respostas">): Analise {
  const res = PERGUNTAS.map((q) => ({ pergunta: q, resposta: a.respostas[q.id]?.resposta ?? null }));
  const respondidas = res.filter((x) => x.resposta).length;
  const contra = res.filter((x): x is { pergunta: Pergunta; resposta: RespostaLegitimo } => !!x.resposta && x.resposta !== x.pergunta.esperada);
  const impeditivas = contra.filter((x) => x.pergunta.impeditiva && x.resposta !== "parcial");
  const atencao = contra.filter((x) => !impeditivas.includes(x));
  const sugestao: ConclusaoLegitimo | null = impeditivas.length ? "desfavoravel" : respondidas < PERGUNTAS.length ? null : atencao.length ? "favoravel_salvaguardas" : "favoravel";
  return { respondidas, total: PERGUNTAS.length, impeditivas, atencao, sugestao };
}

const vazio = (s: string | null | undefined) => !s || !s.trim();

export function pendencias(a: AvaliacaoLegitimoInteresse): string[] {
  const an = analisar(a);
  const p: string[] = [];
  if (vazio(a.interesse)) p.push("Descrever qual é o interesse e o benefício esperado.");
  if (an.respondidas < an.total) p.push(`${an.total - an.respondidas} ${an.total - an.respondidas === 1 ? "pergunta sem resposta" : "perguntas sem resposta"}.`);
  const semJust = an.atencao.concat(an.impeditivas).filter((x) => vazio(a.respostas[x.pergunta.id]?.justificativa)).length;
  if (semJust) p.push(`${semJust} ${semJust === 1 ? "resposta desfavorável sem justificativa" : "respostas desfavoráveis sem justificativa"}.`);
  if (!a.conclusao) p.push("Registrar a conclusão.");
  if (a.conclusao === "favoravel_salvaguardas" && vazio(a.salvaguardas)) p.push("Listar as salvaguardas que tornam o tratamento aceitável.");
  if (a.conclusao && a.conclusao !== "desfavoravel" && an.impeditivas.length) p.push("Há resposta que impede o uso do legítimo interesse: a conclusão não pode ser favorável.");
  if (vazio(a.parecer)) p.push("Registrar o parecer do encarregado.");
  return p;
}

export const linhasSalvaguardas = (s: string | null) =>
  (s ?? "")
    .split("\n")
    .map((l) => l.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);
export const tituloAcaoSalvaguarda = (l: string) => `Legítimo interesse: ${l.replace(/\.$/, "")}`;

// ---------------------------------------------------------------------------------------------

const br = (d: string | null) => (d ? d.slice(0, 10).split("-").reverse().join("/") : "—");
const ou = (s: string | null | undefined, falta: string) => (s && s.trim() ? s.trim() : `[[${falta}]]`);

export function textoLegitimo(a: AvaliacaoLegitimoInteresse, cliente: Cliente, processo: Processo | null): string {
  const an = analisar(a);
  const l: string[] = [];
  const add = (...x: string[]) => l.push(...x.filter((y) => y !== ""), "");
  add("# Avaliação de legítimo interesse");
  add(`**${a.titulo}** · teste de balanceamento (arts. 7º, IX, e 10 da LGPD)`);
  add("## 1. Identificação");
  add(
    `- Controlador: ${cliente.razao_social}${cliente.cnpj ? `, CNPJ ${cliente.cnpj}` : ""}`,
    `- Encarregado: ${cliente.encarregado_nome ?? "[[encarregado]]"}`,
    `- Operação de tratamento: ${processo ? `${processo.nome} (${processo.area})` : "[[operação]]"}`,
    processo ? `- Hipótese legal registrada: ${rotuloBaseLegal(processo.base_legal).toLowerCase()}` : "",
    processo ? `- Dados pessoais: ${processo.dados_pessoais.join(", ") || "—"}` : "",
    processo ? `- Titulares: ${processo.categorias_titulares.join(", ").toLowerCase() || "—"}` : "",
    `- Situação: ${a.situacao === "aprovado" ? `aprovada · versão ${a.versao}, em ${br(a.aprovado_em)}${a.aprovado_por ? ` por ${a.aprovado_por}` : ""}` : a.versao ? `nova versão em elaboração (última aprovada: ${a.versao})` : "rascunho"}`,
    a.proxima_revisao ? `- Próxima revisão: ${br(a.proxima_revisao)}` : "",
  );
  add("## 2. Interesse avaliado");
  add(`Interesse ${a.interessado === "terceiro" ? "de terceiro" : "do próprio controlador"}.`, ou(a.interesse, "qual é o interesse e o benefício esperado"));
  FASES.forEach((f, i) => {
    add(`## ${i + 3}. ${f.titulo}`, f.ajuda);
    for (const q of PERGUNTAS.filter((x) => x.fase === f.id)) {
      const r = a.respostas[q.id];
      const contra = r?.resposta && r.resposta !== q.esperada;
      add(
        `### ${q.texto}`,
        `**${r?.resposta ? ROTULO_RESPOSTA[r.resposta] : "[[sem resposta]]"}**${contra ? (q.impeditiva && r.resposta !== "parcial" ? " · impede o uso do legítimo interesse" : " · ponto de atenção") : ""} (${q.base}). ${r?.justificativa ?? ""}`.trim(),
      );
    }
  });
  add("## 6. Salvaguardas");
  add(linhasSalvaguardas(a.salvaguardas).length ? linhasSalvaguardas(a.salvaguardas).map((s) => `- ${s}`).join("\n") : a.conclusao === "favoravel_salvaguardas" ? "[[salvaguardas]]" : "Nenhuma salvaguarda adicional.");
  add("## 7. Conclusão");
  add(
    an.sugestao ? `Resultado indicado pelas respostas: ${CONCLUSOES[an.sugestao].rotulo.toLowerCase()}.` : "",
    a.conclusao ? `**${CONCLUSOES[a.conclusao].rotulo}.** ${CONCLUSOES[a.conclusao].texto}` : "[[conclusão]]",
    "Se o tratamento mudar (nova finalidade, novos dados, novo destinatário), esta avaliação deve ser refeita. A ANPD pode solicitar relatório de impacto do tratamento baseado em legítimo interesse (art. 10, § 3º).",
  );
  add("## 8. Parecer do encarregado", ou(a.parecer, "parecer do encarregado"));
  add(">> assinaturas: " + [a.aprovado_por ?? "Representante do controlador", cliente.encarregado_nome ?? "Encarregado"].join(" | "));
  return l.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
