// Ações educativas do programa de governança em privacidade: treinamentos, palestras e comunicados
// (art. 50, caput: "ações educativas"; art. 41, § 2º, III: o encarregado orienta funcionários e contratados).
// Prazos (regra do programa, não da lei): cada área que trata dados pessoais recebe uma ação a cada
// 12 meses; a integração acontece em até 30 dias da admissão; a eficácia é avaliada 30 dias depois.
import { rotuloBaseLegal } from "./lgpd";
import type { AcaoEducativa, Cliente, ParticipanteAcaoEducativa, Processo, ResultadoEficacia, SituacaoAcaoEducativa, TipoAcaoEducativa } from "./tipos";

export const MESES_RECICLAGEM = 12;
export const DIAS_EFICACIA = 30;
export const DIAS_INTEGRACAO = 30;

type Tom = "neutro" | "perigo" | "alerta" | "ok" | "info";

export const TIPOS_ACAO: Record<TipoAcaoEducativa, { rotulo: string; ajuda: string; cobre: boolean }> = {
  integracao: { rotulo: "Integração", ajuda: `Para quem acabou de entrar, em até ${DIAS_INTEGRACAO} dias da admissão.`, cobre: true },
  reciclagem: { rotulo: "Reciclagem anual", ajuda: "Para quem trata dados pessoais, uma vez por ano, com a reafirmação da confidencialidade.", cobre: true },
  especifica: { rotulo: "Treinamento específico", ajuda: "Para uma área ou função, sobre as operações que ela executa.", cobre: true },
  palestra: { rotulo: "Palestra ou campanha", ajuda: "Conscientização para um público amplo, sobre um tema.", cobre: true },
  comunicado: { rotulo: "Comunicado", ajuda: "Aviso por e-mail, mural ou intranet. Não substitui o treinamento da área.", cobre: false },
};

export const MODALIDADES = { presencial: "Presencial", online: "Online ao vivo", gravada: "Gravada", material: "Material para leitura" } as const;

export const SITUACOES_ACAO: Record<SituacaoAcaoEducativa, { rotulo: string; tom: Tom }> = {
  planejada: { rotulo: "Planejada", tom: "info" },
  realizada: { rotulo: "Realizada", tom: "ok" },
  cancelada: { rotulo: "Cancelada", tom: "neutro" },
};

export const RESULTADOS_EFICACIA: Record<ResultadoEficacia, { rotulo: string; tom: Tom; ajuda: string }> = {
  eficaz: { rotulo: "Eficaz", tom: "ok", ajuda: "As pessoas aplicam o que foi orientado." },
  parcial: { rotulo: "Eficaz em parte", tom: "alerta", ajuda: "Parte do público ainda não aplica; reforço indicado." },
  nao_eficaz: { rotulo: "Não eficaz", tom: "perigo", ajuda: "O comportamento não mudou; refazer com outra abordagem." },
};

export const METODOS_EFICACIA = [
  "Questionário aplicado após a ação",
  "Observação no posto de trabalho",
  "Teste simulado (ex.: e-mail falso)",
  "Conferência de registros e documentos da área",
  "Conversa com a liderança da área",
];

/** Temas com a pauta mínima de cada um. Textos próprios, com o artigo da lei de referência. */
export const TEMAS: { id: string; rotulo: string; itens: string[] }[] = [
  {
    id: "fundamentos",
    rotulo: "Fundamentos da LGPD",
    itens: [
      "O que é dado pessoal e dado pessoal sensível (art. 5º, I e II)",
      "Os princípios que valem para todo tratamento: finalidade, necessidade, transparência e segurança (art. 6º)",
      "Por que todo tratamento precisa de uma hipótese legal (arts. 7º e 11)",
      "Quem é quem: controlador, operador e encarregado (art. 5º, VI a VIII)",
      "Consequências do descumprimento para a empresa e para as pessoas (art. 52)",
    ],
  },
  {
    id: "direitos",
    rotulo: "Direitos dos titulares e atendimento",
    itens: [
      "Os direitos do titular: confirmação, acesso, correção, eliminação, portabilidade e informação (art. 18)",
      "Como reconhecer um pedido feito por telefone, e-mail ou pessoalmente",
      "Encaminhar o pedido ao encarregado no mesmo dia, sem responder por conta própria",
      "Prazo de 15 dias para a resposta completa (art. 19, II)",
      "Onde fica o portal do titular da empresa",
    ],
  },
  {
    id: "incidentes",
    rotulo: "Incidentes de segurança",
    itens: [
      "Exemplos de incidente: e-mail enviado à pessoa errada, perda de documento, acesso indevido, vírus",
      "Relatar ao encarregado imediatamente, mesmo na dúvida",
      "Não apagar mensagens nem arquivos que sirvam de evidência",
      "A empresa tem 3 dias úteis para comunicar a ANPD quando houver risco relevante (art. 48; Res. CD/ANPD nº 15/2024)",
    ],
  },
  {
    id: "seguranca",
    rotulo: "Segurança no dia a dia",
    itens: [
      "Senhas fortes, sem compartilhar, e bloqueio da tela ao sair (art. 46)",
      "Como identificar e-mails e mensagens falsos antes de clicar",
      "Enviar dados pessoais só pelos canais aprovados, nunca por mensageiro pessoal",
      "Mesa limpa, impressões recolhidas e descarte de papéis em fragmentadora",
      "Cuidado com dados pessoais fora da empresa e em equipamentos pessoais",
    ],
  },
  {
    id: "compartilhamento",
    rotulo: "Compartilhamento com terceiros",
    itens: [
      "Diferença entre operador e outro controlador que recebe os dados (art. 5º, VI e VII)",
      "Só enviar dados a terceiros com contrato ou cláusula de proteção de dados assinados (art. 39)",
      "Enviar só o necessário para a finalidade (art. 6º, III)",
      "Serviço em nuvem com servidor fora do país é transferência internacional (art. 33)",
    ],
  },
  {
    id: "sensiveis",
    rotulo: "Dados sensíveis, de saúde e de crianças",
    itens: [
      "Quais dados são sensíveis e por que exigem cuidado redobrado (art. 5º, II, e art. 11)",
      "Acesso restrito a quem precisa: exames, atestados, biometria",
      "Dados de crianças e adolescentes no melhor interesse deles (art. 14)",
      "Guarda segura de documentos físicos com dados de saúde",
    ],
  },
  {
    id: "confidencialidade",
    rotulo: "Confidencialidade e políticas internas",
    itens: [
      "Política de privacidade e política de segurança da informação da empresa",
      "Dever de sigilo sobre os dados pessoais acessados no trabalho (arts. 46 e 47)",
      "Reafirmação do termo de confidencialidade",
      "Canal para dúvidas e relatos: o encarregado",
    ],
  },
  {
    id: "area",
    rotulo: "Operações de tratamento da área",
    itens: ["Montado com o registro das operações das áreas escolhidas: dados, finalidade, hipótese legal, conservação e compartilhamento"],
  },
];

export const rotuloTema = (id: string) => TEMAS.find((t) => t.id === id)?.rotulo ?? id;

export const br = (d: string | null) => (d ? d.slice(0, 10).split("-").reverse().join("/") : "—");
const dia = (d: string) => d.slice(0, 10);
export function somarDias(data: string, dias: number) {
  return new Date(Date.parse(`${dia(data)}T12:00:00Z`) + dias * 86_400_000).toISOString().slice(0, 10);
}
export function somarMeses(data: string, meses: number) {
  const d = new Date(`${dia(data)}T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + meses);
  return d.toISOString().slice(0, 10);
}

/** A ação cobre a área? (sem áreas = todas) */
export const cobreArea = (a: Pick<AcaoEducativa, "areas">, area: string) => a.areas.length === 0 || a.areas.includes(area);

// ------------------------------------------------------------------ participantes

/** Lê "Nome; Área; nota" (um por linha). Área e nota são opcionais. */
export function lerParticipantes(textoLivre: string, presente: boolean): ParticipanteAcaoEducativa[] {
  return textoLivre
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [nome, area, nota] = l.split(/\s*[;\t]\s*/);
      const n = nota ? Number(nota.replace(",", ".")) : NaN;
      return { nome: nome.slice(0, 120), area: area?.trim() || null, presente, nota: Number.isFinite(n) && n >= 0 && n <= 10 ? n : null };
    });
}

export const escreverParticipantes = (lista: ParticipanteAcaoEducativa[]) =>
  lista.map((p) => [p.nome, p.area ?? "", p.nota ?? ""].join("; ").replace(/(; )+$/, "")).join("\n");

export function presenca(a: Pick<AcaoEducativa, "participantes">) {
  const total = a.participantes.length;
  const presentes = a.participantes.filter((p) => p.presente).length;
  const notas = a.participantes.filter((p) => p.presente && p.nota !== null).map((p) => p.nota!);
  return {
    total,
    presentes,
    pct: total ? Math.round((presentes / total) * 100) : null,
    media: notas.length ? Math.round((notas.reduce((x, y) => x + y, 0) / notas.length) * 10) / 10 : null,
  };
}

// ------------------------------------------------------------------ situação e pendências

export type SituacaoEficacia = "nao_se_aplica" | "aguardando" | "vencida" | ResultadoEficacia;

export function situacaoEficacia(a: AcaoEducativa, hoje: string): SituacaoEficacia {
  if (a.eficacia_resultado) return a.eficacia_resultado;
  if (a.situacao !== "realizada" || a.tipo === "comunicado") return "nao_se_aplica";
  const prevista = a.eficacia_prevista ?? (a.data ? somarDias(a.data, DIAS_EFICACIA) : null);
  return prevista && prevista < hoje ? "vencida" : "aguardando";
}

export const ROTULO_EFICACIA: Record<SituacaoEficacia, { rotulo: string; tom: Tom }> = {
  nao_se_aplica: { rotulo: "—", tom: "neutro" },
  aguardando: { rotulo: "A avaliar", tom: "info" },
  vencida: { rotulo: "Avaliação vencida", tom: "perigo" },
  eficaz: { rotulo: RESULTADOS_EFICACIA.eficaz.rotulo, tom: "ok" },
  parcial: { rotulo: RESULTADOS_EFICACIA.parcial.rotulo, tom: "alerta" },
  nao_eficaz: { rotulo: RESULTADOS_EFICACIA.nao_eficaz.rotulo, tom: "perigo" },
};

/** O que falta para o registro da ação servir de evidência. */
export function pendencias(a: AcaoEducativa, hoje: string): string[] {
  const p: string[] = [];
  if (!a.data) p.push("Informe a data da ação.");
  if (a.temas.length === 0) p.push("Escolha ao menos um tema.");
  if (!a.conteudo?.trim()) p.push("Registre a pauta ou o conteúdo apresentado.");
  if (a.situacao === "planejada" && a.data && a.data < hoje) p.push("A data já passou: marque como realizada (com a lista de presença) ou cancelada.");
  if (a.situacao === "realizada") {
    if (a.tipo !== "comunicado" && !a.instrutor) p.push("Informe quem conduziu a ação.");
    if (a.tipo !== "comunicado" && presenca(a).presentes === 0) p.push("Registre os participantes presentes.");
    if (a.tipo === "reciclagem" && !a.confidencialidade) p.push("Na reciclagem anual, registre a reafirmação do compromisso de confidencialidade.");
    const ef = situacaoEficacia(a, hoje);
    if (ef === "vencida") p.push(`Avaliação de eficácia vencida desde ${br(a.eficacia_prevista)}.`);
    if (a.eficacia_resultado && !a.eficacia_metodo) p.push("Informe como a eficácia foi avaliada.");
  }
  return p;
}

// ------------------------------------------------------------------ cobertura das áreas

export type SituacaoCobertura = "em_dia" | "proxima" | "vencida" | "nunca";
export const SITUACOES_COBERTURA: Record<SituacaoCobertura, { rotulo: string; tom: Tom }> = {
  em_dia: { rotulo: "Em dia", tom: "ok" },
  proxima: { rotulo: "Vence em breve", tom: "alerta" },
  vencida: { rotulo: "Vencida", tom: "perigo" },
  nunca: { rotulo: "Nunca recebeu", tom: "perigo" },
};

export interface CoberturaArea {
  area: string;
  operacoes: number;
  sensiveis: number;
  ultima: AcaoEducativa | null;
  /** data em que a área precisa da próxima ação (hoje, se nunca recebeu) */
  proxima: string;
  planejada: AcaoEducativa | null;
  situacao: SituacaoCobertura;
}

/** Cada área do registro das operações precisa de uma ação educativa a cada 12 meses. */
export function coberturaPorArea(processos: Processo[], acoes: AcaoEducativa[], hoje: string, janela = 60): CoberturaArea[] {
  const areas = [...new Set(processos.map((p) => p.area?.trim()).filter((a): a is string => !!a))].sort((a, b) => a.localeCompare(b));
  const validas = acoes.filter((a) => TIPOS_ACAO[a.tipo].cobre && a.data);
  return areas.map((area) => {
    const ops = processos.filter((p) => p.area?.trim() === area);
    const ultima =
      validas.filter((a) => a.situacao === "realizada" && cobreArea(a, area)).sort((x, y) => y.data!.localeCompare(x.data!))[0] ?? null;
    const planejada = validas.filter((a) => a.situacao === "planejada" && cobreArea(a, area) && a.data! >= hoje).sort((x, y) => x.data!.localeCompare(y.data!))[0] ?? null;
    const proxima = ultima ? somarMeses(ultima.data!, MESES_RECICLAGEM) : hoje;
    const situacao: SituacaoCobertura = !ultima ? "nunca" : proxima < hoje ? "vencida" : proxima <= somarDias(hoje, janela) ? "proxima" : "em_dia";
    return { area, operacoes: ops.length, sensiveis: ops.filter((p) => p.dados_sensiveis).length, ultima, proxima, planejada, situacao };
  });
}

// ------------------------------------------------------------------ pauta e documentos

/** Pauta sugerida com os temas escolhidos e, no tema "area", as operações do registro. */
export function pautaSugerida(temas: string[], areas: string[], processos: Processo[]) {
  const linhas: string[] = [];
  for (const id of temas) {
    const t = TEMAS.find((x) => x.id === id);
    if (!t) continue;
    linhas.push(`### ${t.rotulo}`);
    if (t.id !== "area") {
      linhas.push(...t.itens.map((i) => `- ${i}`), "");
      continue;
    }
    const alvo = areas.length ? processos.filter((p) => areas.includes(p.area)) : processos;
    if (!alvo.length) {
      linhas.push("- [[Operações da área: cadastre-as no registro das operações]]", "");
      continue;
    }
    for (const p of alvo) {
      const partes = [
        `finalidade: ${p.finalidade || "[[a definir]]"}`,
        `dados: ${p.dados_pessoais.join(", ") || "[[a definir]]"}${p.dados_sensiveis ? " (inclui dado sensível)" : ""}`,
        `hipótese legal: ${p.base_legal ? rotuloBaseLegal(p.base_legal) : "[[a definir]]"}`,
        `conservação: ${p.retencao || "[[a definir]]"}`,
        p.compartilhamento ? `compartilhado com: ${p.compartilhamento}` : "",
      ].filter(Boolean);
      linhas.push(`- **${p.nome}** (${p.area}) · ${partes.join(" · ")}`);
    }
    linhas.push("");
  }
  return linhas.join("\n").trim();
}

const limpo = (s: string | null | undefined) => (s ?? "").replace(/\[\[|\]\]/g, "").replace(/\n+/g, " ").trim();
const minutos = (m: number | null) => (m ? (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`) : "—");
const rotuloAreas = (a: AcaoEducativa) => (a.areas.length ? a.areas.join(", ") : "Todas as áreas");

/** Registro da ação (evidência do programa), em markdown reduzido. */
export function textoRegistro(a: AcaoEducativa, cliente: Pick<Cliente, "razao_social" | "encarregado_nome">, hoje: string) {
  const pr = presenca(a);
  const ef = situacaoEficacia(a, hoje);
  const l: string[] = [];
  const add = (...x: string[]) => l.push(...x, "");
  add(`# Registro de ação educativa`);
  add(`**${limpo(cliente.razao_social)}** · ${limpo(a.titulo)}`);
  add("## Identificação");
  add(
    [
      `- Tipo: ${TIPOS_ACAO[a.tipo].rotulo}`,
      `- Situação: ${SITUACOES_ACAO[a.situacao].rotulo}`,
      `- Data: ${br(a.data)}${a.duracao_min ? ` · duração: ${minutos(a.duracao_min)}` : ""}`,
      `- Modalidade: ${a.modalidade ? MODALIDADES[a.modalidade] : "[[a definir]]"}`,
      `- Conduzida por: ${limpo(a.instrutor) || "[[a definir]]"}`,
      `- Áreas: ${rotuloAreas(a)}${a.publico ? ` · público: ${limpo(a.publico)}` : ""}`,
      `- Temas: ${a.temas.map(rotuloTema).join("; ") || "[[a definir]]"}`,
      a.material_url ? `- Material: ${limpo(a.material_url)}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  );
  add("## Pauta");
  add(a.conteudo?.trim() ? a.conteudo.trim() : "[[Registre a pauta apresentada]]");
  if (a.tipo !== "comunicado") {
    add("## Participantes");
    add(
      pr.total
        ? `${pr.presentes} de ${pr.total} convocados presentes${pr.pct !== null ? ` (${pr.pct}%)` : ""}${pr.media !== null ? `; nota média ${String(pr.media).replace(".", ",")}` : ""}.`
        : "[[Registre os participantes]]",
    );
    if (pr.total)
      add(
        a.participantes
          .map((p) => `- ${limpo(p.nome)}${p.area ? ` · ${limpo(p.area)}` : ""} · ${p.presente ? "presente" : "ausente"}${p.nota !== null ? ` · nota ${String(p.nota).replace(".", ",")}` : ""}`)
          .join("\n"),
      );
    if (a.confidencialidade) add("Os participantes presentes reafirmaram o compromisso de confidencialidade sobre os dados pessoais a que têm acesso (arts. 46 e 47).");
    add("## Avaliação de eficácia");
    add(
      a.eficacia_resultado
        ? `${RESULTADOS_EFICACIA[a.eficacia_resultado].rotulo}, avaliada em ${br(a.eficacia_em)}${a.eficacia_metodo ? ` por ${limpo(a.eficacia_metodo).toLowerCase()}` : ""}.${a.eficacia_observacao ? ` ${limpo(a.eficacia_observacao)}` : ""}`
        : ef === "nao_se_aplica"
          ? "Prevista para 30 dias após a realização."
          : `A avaliar até ${br(a.eficacia_prevista)}.`,
    );
  }
  add(`>> assinaturas: ${limpo(a.instrutor) || "Responsável pela ação"} | ${limpo(cliente.encarregado_nome) || "Encarregado"}`);
  return l.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

/** Lista de presença para assinatura, com linhas em branco para quem não estava na lista. */
export function textoListaPresenca(a: AcaoEducativa, cliente: Pick<Cliente, "razao_social">) {
  const l: string[] = [];
  const add = (...x: string[]) => l.push(...x, "");
  add("# Lista de presença");
  add(`**${limpo(cliente.razao_social)}** · ${limpo(a.titulo)}`);
  add(`Data: ${br(a.data)} · ${a.modalidade ? MODALIDADES[a.modalidade] : "Modalidade: ______"} · Conduzida por: ${limpo(a.instrutor) || "______________________"}`);
  add(`Temas: ${a.temas.map(rotuloTema).join("; ") || "______________________"}`);
  if (a.confidencialidade || a.tipo === "reciclagem")
    add("Ao assinar, declaro que participei desta ação e reafirmo o compromisso de manter em sigilo os dados pessoais a que tenho acesso no trabalho, usando-os só para as finalidades da empresa.");
  const nomes = a.participantes.length ? a.participantes : [];
  add(
    [
      ...nomes.map((p) => `- ${limpo(p.nome)}${p.area ? ` (${limpo(p.area)})` : ""}: assinatura ________________________________`),
      ...Array.from({ length: Math.max(5, 15 - nomes.length) }, () => "- Nome: ______________________ Área: ____________ Assinatura: ______________________"),
    ].join("\n"),
  );
  add("Registre só nome e área; outros dados pessoais não são necessários para comprovar a participação.");
  return l.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

export const tituloAcaoReforco = (a: Pick<AcaoEducativa, "titulo">) => `Ação educativa: reforçar “${a.titulo}”`;
