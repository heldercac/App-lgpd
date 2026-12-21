// Relatório mensal do encarregado: o que aconteceu no programa de privacidade do cliente no mês
// (requerimentos, incidentes, plano de ação, documentos, operadores, riscos) e o que vem a seguir.
// O texto sai no formato reduzido de lib/documentos/texto.ts, o mesmo da tela, da impressão e do Word.
import { faseAtual, proximoPrazo, prazoComunicacao, ROTULO_TIPO } from "./ocorrencias";
import { situacaoOperador, verificacoesDoOperador } from "./operadores";
import { PAPEIS_TERCEIRO, papelDe } from "./agentes";
import { calcularResultado, obterModelo } from "./questionarios/modelos";
import { resumoRiscos, type ItemRisco } from "./riscos";
import { ACOES_CONSENTIMENTO } from "./cookies";
import { MESES_RECICLAGEM, TIPOS_ACAO, coberturaPorArea, presenca } from "./acoes-educativas";
import type { SiteCookies, ConsentimentoCookies, Acao, AcaoEducativa, Avaliacao, Cliente, Documento, Fornecedor, Incidente, Processo, RelatorioMensal, RevisaoRiscos, Solicitacao } from "./tipos";

export interface FontesRelatorio {
  processos: Processo[];
  solicitacoes: Solicitacao[];
  incidentes: Incidente[];
  acoes: Acao[];
  avaliacoes: Avaliacao[];
  fornecedores: Fornecedor[];
  documentos: Documento[];
  riscos: ItemRisco[];
  revisoesRiscos?: RevisaoRiscos[];
  acoesEducativas?: AcaoEducativa[];
  sitesCookies?: SiteCookies[];
  /** escolhas registradas (ao menos as do mês) */
  consentimentos?: ConsentimentoCookies[];
}

// ------------------------------------------------------------------ datas

const fmtDia = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" });
/** Data "AAAA-MM-DD" no horário de Brasília (datas sem hora ficam como estão). */
export const diaDe = (d: string | Date) => (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : fmtDia.format(new Date(d)));
const mesDe = (d: string | null | undefined) => (d ? diaDe(d).slice(0, 7) : null);
const br = (dia: string) => dia.split("-").reverse().join("/");
const brCurta = (dia: string) => br(dia).slice(0, 5);

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const rotuloMes = (mes: string) => `${MESES[Number(mes.slice(5, 7)) - 1]} de ${mes.slice(0, 4)}`;
export const mesValido = (m: unknown): m is string => typeof m === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(m);

/** Últimos n meses, do atual para trás. */
export function mesesRecentes(hoje: Date, n = 12) {
  const [a, m] = diaDe(hoje).split("-").map(Number);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(a, m - 1 - i, 1));
    return d.toISOString().slice(0, 7);
  });
}

function ultimoDia(mes: string) {
  const [a, m] = mes.split("-").map(Number);
  return new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10);
}

const diasEntre = (de: string, ate: string) => Math.round((Date.parse(diaDe(ate)) - Date.parse(diaDe(de))) / 86_400_000);

// ---------------------------------------------------------------- cálculo

export function montarRelatorio(f: FontesRelatorio, mes: string, agora = new Date()) {
  const hoje = diaDe(agora);
  const fim = ultimoDia(mes);
  const noMes = (d: string | null | undefined) => mesDe(d) === mes;
  const ateFim = (d: string | null | undefined) => !!d && diaDe(d) <= fim;

  // Requerimentos de titulares (art. 18; resposta completa em até 15 dias, art. 19, II)
  const recebidos = f.solicitacoes.filter((s) => noMes(s.recebida_em));
  const respondidos = f.solicitacoes.filter((s) => noMes(s.respondida_em));
  const noPrazo = respondidos.filter((s) => diaDe(s.respondida_em!) <= diaDe(s.prazo_em)).length;
  const tempoMedio = respondidos.length ? Math.round(respondidos.reduce((t, s) => t + diasEntre(s.recebida_em, s.respondida_em!), 0) / respondidos.length) : null;
  const emAberto = f.solicitacoes.filter((s) => s.situacao === "recebida" || s.situacao === "em_analise");
  const vencidos = emAberto.filter((s) => diaDe(s.prazo_em) < hoje);

  // Incidentes e não conformidades
  const registradas = f.incidentes.filter((o) => noMes(o.detectado_em));
  const encerradas = f.incidentes.filter((o) => noMes(o.encerrado_em));
  const comunicadas = f.incidentes.filter((o) => noMes(o.comunicado_anpd_em));
  const abertas = f.incidentes.filter((o) => o.situacao !== "encerrado");
  const aClassificar = abertas.filter((o) => !o.tipo);
  const comunicacaoPendente = abertas.filter((o) => prazoComunicacao(o));
  const ocorrenciasVencidas = abertas.filter((o) => {
    const p = proximoPrazo(o);
    return p && diaDe(p.data) < hoje;
  });

  // Plano de ação
  const concluidas = f.acoes.filter((a) => a.situacao === "concluida" && noMes(a.concluida_em));
  const criadas = f.acoes.filter((a) => noMes(a.criado_em));
  const atrasadas = f.acoes.filter((a) => a.situacao !== "concluida" && a.prazo && a.prazo < hoje);
  const totalConcluidas = f.acoes.filter((a) => a.situacao === "concluida").length;
  const pctPlano = f.acoes.length ? Math.round((totalConcluidas / f.acoes.length) * 100) : null;

  // Documentos
  const aprovados = f.documentos.filter((d) => d.versoes.some((v) => noMes(v.aprovado_em)));
  const revisaoVencida = f.documentos.filter((d) => d.situacao === "aprovado" && d.proxima_revisao && d.proxima_revisao < hoje);
  const emRevisao = f.documentos.filter((d) => d.situacao === "em_revisao");
  const temPolitica = f.documentos.some((d) => d.modelo === "politica-privacidade" && d.versao > 0);

  // Operadores
  const situacoes = f.fornecedores.map((o) => ({ o, s: situacaoOperador(o, f.avaliacoes) }));
  const verificados = f.fornecedores.flatMap((o) => verificacoesDoOperador(o, f.avaliacoes).filter((v) => noMes(v.data)).map((v) => ({ nome: o.nome, ...v })));
  const reavaliacaoVencida = situacoes.filter(({ s }) => s.proxima < hoje && !s.emAndamento);
  const aditivosAssinados = f.fornecedores.filter((o) => noMes(o.aditivo_assinado_em));
  const aditivosPendentes = situacoes.filter(({ s }) => s.aditivo !== "assinado").length;

  // Registro das operações
  const atualizados = f.processos.filter((p) => noMes(p.atualizado_em));
  const sensiveis = f.processos.filter((p) => p.dados_sensiveis).length;

  // Diagnóstico de maturidade: o último respondido até o fim do mês
  const modeloDiag = obterModelo("diagnostico-situacional");
  const diagnosticos = f.avaliacoes
    .filter((a) => a.modelo === "diagnostico-situacional" && a.situacao === "respondida" && ateFim(a.respondida_em))
    .sort((a, b) => b.respondida_em!.localeCompare(a.respondida_em!));
  const maturidade = modeloDiag && diagnosticos[0] ? { nota: calcularResultado(modeloDiag, diagnosticos[0].respostas).geral, data: diaDe(diagnosticos[0].respondida_em!) } : null;
  const diagnosticosNoMes = f.avaliacoes.filter((a) => !a.fornecedor_id && a.situacao === "respondida" && noMes(a.respondida_em));

  // Riscos (situação atual) e decisões da diretoria no mês
  const riscos = resumoRiscos(f.riscos);
  const decisoes = f.riscos.filter((i) => i.tratamento?.decisao && noMes(i.tratamento.decidido_em));
  const revisoes = [...(f.revisoesRiscos ?? [])].sort((a, b) => b.realizada_em.localeCompare(a.realizada_em));
  const revisaoNoMes = revisoes.find((x) => noMes(x.realizada_em)) ?? null;
  const ultimaRevisao = revisoes.find((x) => x.realizada_em <= fim) ?? null;

  // Ações educativas (arts. 41, § 2º, III, e 50)
  const educ = f.acoesEducativas ?? [];
  const educRealizadas = educ.filter((a) => a.situacao === "realizada" && noMes(a.data));
  const cobertura = coberturaPorArea(f.processos, educ, hoje);
  const educacao = {
    ativo: !!f.acoesEducativas,
    realizadas: educRealizadas,
    presentes: educRealizadas.reduce((s, a) => s + presenca(a).presentes, 0),
    areas: cobertura.length,
    vencidas: cobertura.filter((c) => c.situacao === "vencida" || c.situacao === "nunca").map((c) => c.area),
    planejadas: educ.filter((a) => a.situacao === "planejada" && a.data && a.data >= hoje),
  };

  // Cookies e consentimento nos sites (arts. 7º, I, e 8º)
  const sitesCk = (f.sitesCookies ?? []).filter((s) => s.ativo);
  const escolhasMes = (f.consentimentos ?? []).filter((c) => noMes(c.registrado_em));
  const cookies = {
    ativo: sitesCk.length > 0,
    sites: sitesCk.length,
    escolhas: escolhasMes.length,
    porAcao: Object.fromEntries((Object.keys(ACOES_CONSENTIMENTO) as (keyof typeof ACOES_CONSENTIMENTO)[]).map((k) => [k, escolhasMes.filter((c) => c.acao === k).length])) as Record<keyof typeof ACOES_CONSENTIMENTO, number>,
    revisaoVencida: sitesCk.filter((s) => !s.proxima_revisao || s.proxima_revisao < hoje).map((s) => s.dominio || s.nome),
  };

  // Próximos 30 dias
  const limite = diaDe(new Date(agora.getTime() + 30 * 86_400_000));
  const proximos: { data: string; tipo: string; descricao: string }[] = [
    ...emAberto.map((s) => ({ data: diaDe(s.prazo_em), tipo: "Requerimento", descricao: `${s.tipo} (protocolo ${s.protocolo})` })),
    ...abertas.flatMap((o) => {
      const p = proximoPrazo(o);
      return p ? [{ data: diaDe(p.data), tipo: o.tipo ? ROTULO_TIPO[o.tipo] : "Ocorrência", descricao: `${p.rotulo}: ${o.titulo}` }] : [];
    }),
    ...f.acoes.filter((a) => a.situacao !== "concluida" && a.prazo).map((a) => ({ data: a.prazo!, tipo: "Plano de ação", descricao: a.titulo })),
    ...situacoes.filter(({ s }) => !s.emAndamento).map(({ o, s }) => ({ data: s.proxima, tipo: PAPEIS_TERCEIRO[papelDe(o)].rotulo, descricao: `Reavaliar ${o.nome}` })),
    ...f.documentos.filter((d) => d.situacao === "aprovado" && d.proxima_revisao).map((d) => ({ data: d.proxima_revisao!, tipo: "Documento", descricao: `Revisar ${d.titulo}` })),
    ...educacao.planejadas.map((a) => ({ data: a.data!, tipo: "Ação educativa", descricao: a.titulo })),
  ]
    .filter((p) => p.data >= hoje && p.data <= limite)
    .sort((a, b) => a.data.localeCompare(b.data));

  return {
    mes,
    hoje,
    parcial: mes === hoje.slice(0, 7),
    maturidade,
    diagnosticosNoMes,
    titulares: { recebidos, respondidos, noPrazo, tempoMedio, emAberto, vencidos },
    ocorrencias: { registradas, encerradas, comunicadas, abertas, aClassificar, comunicacaoPendente, vencidas: ocorrenciasVencidas },
    plano: { concluidas, criadas, atrasadas, total: f.acoes.length, totalConcluidas, pct: pctPlano },
    documentos: { aprovados, revisaoVencida, emRevisao, temPolitica, total: f.documentos.length },
    operadores: { total: f.fornecedores.length, verificados, reavaliacaoVencida: reavaliacaoVencida.map(({ o, s }) => ({ nome: o.nome, proxima: s.proxima })), aditivosAssinados, aditivosPendentes },
    registro: { total: f.processos.length, atualizados, sensiveis },
    riscos: { ...riscos, decisoes, revisaoNoMes, ultimaRevisao, revisaoVencida: ultimaRevisao ? ultimaRevisao.proxima_em < hoje : riscos.total > 0 },
    educacao,
    cookies,
    proximos,
  };
}

export type Relatorio = ReturnType<typeof montarRelatorio>;

/** Pontos que pedem atenção da alta administração, do mais grave para o menos. */
export function alertas(r: Relatorio): string[] {
  const a: string[] = [];
  const n = (x: number, um: string, varios: string) => `${x} ${x === 1 ? um : varios}`;
  if (r.ocorrencias.comunicacaoPendente.length) a.push(`${n(r.ocorrencias.comunicacaoPendente.length, "incidente", "incidentes")} com comunicação à ANPD em aberto.`);
  if (r.titulares.vencidos.length) a.push(`${n(r.titulares.vencidos.length, "requerimento de titular vencido", "requerimentos de titulares vencidos")}.`);
  if (r.ocorrencias.vencidas.length) a.push(`${n(r.ocorrencias.vencidas.length, "ocorrência com fase vencida", "ocorrências com fase vencida")}.`);
  if (r.ocorrencias.aClassificar.length) a.push(`${n(r.ocorrencias.aClassificar.length, "relato aguardando", "relatos aguardando")} classificação do encarregado.`);
  if (r.riscos.semTratamento) a.push(`${n(r.riscos.semTratamento, "risco médio ou alto sem tratamento", "riscos médios ou altos sem tratamento")}.`);
  if (r.riscos.revisaoVencida) a.push(r.riscos.ultimaRevisao ? `Revisão semestral do mapa de riscos vencida desde ${br(r.riscos.ultimaRevisao.proxima_em)}.` : "Mapa de riscos sem revisão periódica registrada.");
  if (r.riscos.aguardando) a.push(`${n(r.riscos.aguardando, "risco aguarda", "riscos aguardam")} decisão da diretoria.`);
  if (!r.documentos.temPolitica) a.push("Sem política de privacidade aprovada.");
  if (r.documentos.revisaoVencida.length) a.push(`${n(r.documentos.revisaoVencida.length, "documento com revisão vencida", "documentos com revisão vencida")}.`);
  if (r.operadores.reavaliacaoVencida.length) a.push(`${n(r.operadores.reavaliacaoVencida.length, "terceiro com verificação vencida", "terceiros com verificação vencida")}.`);
  if (r.educacao.vencidas.length) a.push(`${n(r.educacao.vencidas.length, "área sem ação educativa", "áreas sem ação educativa")} nos últimos ${MESES_RECICLAGEM} meses.`);
  if (r.cookies.revisaoVencida.length) a.push(`Lista de cookies sem revisão em dia: ${r.cookies.revisaoVencida.join(", ")}.`);
  if (r.plano.atrasadas.length) a.push(`${n(r.plano.atrasadas.length, "ação do plano atrasada", "ações do plano atrasadas")}.`);
  return a;
}

// ------------------------------------------------------------------ texto

/** Tira a marcação do formato de texto de dentro de valores digitados. */
const limpo = (s: string | null | undefined) =>
  (s ?? "").replace(/\*\*|\[\[|\]\]/g, "").replace(/^(#+|-|>>)\s*/gm, "").replace(/\s+/g, " ").trim();

/** Linhas livres (comentários) viram parágrafos; linhas com "-" viram itens. */
function blocoLivre(s: string) {
  return s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => (/^[-•*]\s+/.test(l) ? `- ${limpo(l.replace(/^[-•*]\s+/, ""))}` : `${limpo(l)}\n`))
    .join("\n");
}

const lista = (itens: string[], vazio: string) => (itens.length ? itens.map((i) => `- ${i}`).join("\n") : vazio);

export function textoRelatorio(r: Relatorio, cliente: Pick<Cliente, "razao_social" | "encarregado_nome">, registro: RelatorioMensal | null) {
  const t = r.titulares;
  const o = r.ocorrencias;
  const p = r.plano;
  const pl = (x: number, um: string, varios: string) => `${x} ${x === 1 ? um : varios}`;
  const situacao = (d: string) => `situação em ${br(d)}`;
  const linhas: string[] = [];
  const add = (...l: string[]) => linhas.push(...l, "");

  add(`# Relatório do encarregado – ${rotuloMes(r.mes)}`);
  add(
    `**${limpo(cliente.razao_social)}** · Encarregado: ${limpo(cliente.encarregado_nome) || "[[não nomeado]]"} · Gerado em ${br(r.hoje)}${r.parcial ? " (mês em andamento)" : ""}`,
  );

  add("## Resumo");
  const resumo = [
    r.maturidade ? `Maturidade no último diagnóstico: **${r.maturidade.nota}%** (${br(r.maturidade.data)}).` : "Ainda sem diagnóstico de maturidade.",
    p.pct === null ? "Plano de ação ainda sem ações." : `Plano de ação: **${p.pct}%** concluído (${p.totalConcluidas} de ${p.total}), ${pl(p.concluidas.length, "ação concluída", "ações concluídas")} no mês.`,
    `No mês: ${pl(t.recebidos.length, "requerimento de titular recebido", "requerimentos de titulares recebidos")}, ${pl(o.registradas.length, "ocorrência registrada", "ocorrências registradas")} e ${pl(r.documentos.aprovados.length, "documento aprovado", "documentos aprovados")}.`,
  ];
  add(resumo.join(" "));
  const al = alertas(r);
  add("### Pontos de atenção", lista(al, `Nenhum ponto de atenção (${situacao(r.hoje)}).`));

  if (registro?.comentarios?.trim()) add("### Análise do encarregado", blocoLivre(registro.comentarios));

  add("## Requerimentos de titulares");
  add(
    `Recebidos no mês: **${t.recebidos.length}**. Respondidos no mês: **${t.respondidos.length}**` +
      (t.respondidos.length ? `, ${t.noPrazo} dentro do prazo, em média ${pl(t.tempoMedio ?? 0, "dia", "dias")} para responder.` : ".") +
      ` Em aberto: ${t.emAberto.length}, ${pl(t.vencidos.length, "vencido", "vencidos")} (${situacao(r.hoje)}).`,
  );
  add(lista(t.recebidos.map((s) => `${brCurta(diaDe(s.recebida_em))} · ${limpo(s.tipo)} · protocolo ${limpo(s.protocolo)} · ${s.respondida_em ? `respondido em ${brCurta(diaDe(s.respondida_em))}` : "em aberto"}`), ""));

  add("## Incidentes e não conformidades");
  add(
    `Registradas no mês: **${o.registradas.length}**. Encerradas no mês: **${o.encerradas.length}**. Comunicações à ANPD no mês: **${o.comunicadas.length}**. Em tratamento: ${o.abertas.length} (${situacao(r.hoje)}).`,
  );
  add(
    lista(
      o.registradas.map((x) => {
        const n = faseAtual(x);
        const onde = x.nao_aplicavel ? "não aplicável" : !x.tipo ? "a classificar" : n === 7 ? "encerrada" : `fase ${n} de 6`;
        const tipo = x.tipo ? ROTULO_TIPO[x.tipo] : "Relato";
        const anpd = x.tipo === "incidente" && x.risco_relevante ? (x.comunicado_anpd_em ? `, comunicado à ANPD em ${brCurta(diaDe(x.comunicado_anpd_em))}` : ", comunicação à ANPD exigida") : "";
        return `${brCurta(diaDe(x.detectado_em))} · ${tipo}: ${limpo(x.titulo)} · ${onde}${anpd}`;
      }),
      "",
    ),
  );

  add("## Plano de ação");
  add(`Concluídas no mês: **${p.concluidas.length}**. Novas no mês: **${p.criadas.length}**. Atrasadas: **${p.atrasadas.length}** (${situacao(r.hoje)}).`);
  if (p.concluidas.length) add("### Concluídas", lista(p.concluidas.map((a) => limpo(a.titulo)), ""));
  if (p.atrasadas.length)
    add("### Atrasadas", lista(p.atrasadas.map((a) => `${limpo(a.titulo)} · prazo ${br(a.prazo!)}${a.responsavel ? ` · ${limpo(a.responsavel)}` : ""}`), ""));

  add("## Riscos à privacidade");
  add(
    `${pl(r.riscos.total, "risco analisado", "riscos analisados")}: ${r.riscos.altos} com risco inerente alto, ${r.riscos.semTratamento} sem tratamento e ${r.riscos.aguardando} aguardando decisão da diretoria (${situacao(r.hoje)}).`,
  );
  add(
    r.riscos.revisaoNoMes
      ? `Revisão do mapa realizada em ${br(r.riscos.revisaoNoMes.realizada_em)}${r.riscos.revisaoNoMes.conclusoes ? `: ${limpo(r.riscos.revisaoNoMes.conclusoes)}` : "."}`
      : r.riscos.ultimaRevisao
        ? `Última revisão do mapa em ${br(r.riscos.ultimaRevisao.realizada_em)}; próxima prevista para ${br(r.riscos.ultimaRevisao.proxima_em)}.`
        : "Nenhuma revisão periódica do mapa registrada.",
  );
  if (r.riscos.decisoes.length)
    add("### Decisões da diretoria no mês", lista(r.riscos.decisoes.map((i) => `${limpo(i.titulo)} · ${i.tratamento!.decisao === "aceito" ? "risco aceito" : "aceite recusado"}`), ""));

  add("## Documentos");
  add(
    `${pl(r.documentos.aprovados.length, "documento aprovado", "documentos aprovados")} no mês, ${r.documentos.emRevisao.length} em revisão e ${pl(r.documentos.revisaoVencida.length, "com revisão vencida", "com revisão vencida")}.`,
  );
  add(
    lista(
      [
        ...r.documentos.aprovados.map((d) => `Aprovado: ${limpo(d.titulo)}`),
        ...r.documentos.revisaoVencida.map((d) => `Revisão vencida desde ${br(d.proxima_revisao!)}: ${limpo(d.titulo)}`),
      ],
      "",
    ),
  );

  add("## Operadores e controladores");
  add(
    `${pl(r.operadores.total, "terceiro cadastrado", "terceiros cadastrados")} (operadores e outros controladores). Verificações no mês: **${r.operadores.verificados.length}**. Instrumentos contratuais assinados no mês: **${r.operadores.aditivosAssinados.length}**; ${pl(r.operadores.aditivosPendentes, "terceiro ainda sem instrumento assinado", "terceiros ainda sem instrumento assinado")}.`,
  );
  add(
    lista(
      [
        ...r.operadores.verificados.map((v) => `Verificado: ${limpo(v.nome)} · ${limpo(v.resultado)}`),
        ...r.operadores.reavaliacaoVencida.map((v) => `Verificação vencida desde ${br(v.proxima)}: ${limpo(v.nome)}`),
      ],
      "",
    ),
  );

  add("## Registro das operações de tratamento");
  add(
    `${pl(r.registro.total, "operação registrada", "operações registradas")}, ${r.registro.sensiveis} com dados pessoais sensíveis. ${pl(r.registro.atualizados.length, "operação incluída ou revisada", "operações incluídas ou revisadas")} no mês.`,
  );
  if (r.diagnosticosNoMes.length) add(lista(r.diagnosticosNoMes.map((a) => `Avaliação respondida: ${limpo(a.titulo)}`), ""));

  if (r.educacao.ativo) {
    const e = r.educacao;
    add("## Ações educativas");
    add(
      `Realizadas no mês: **${e.realizadas.length}**, com ${pl(e.presentes, "presença", "presenças")}. ${e.areas ? `${e.areas - e.vencidas.length} de ${pl(e.areas, "área", "áreas")} do registro com ação educativa nos últimos ${MESES_RECICLAGEM} meses (${situacao(r.hoje)}).` : ""}`,
    );
    add(
      lista(
        [
          ...e.realizadas.map((a) => `${brCurta(a.data!)} · ${TIPOS_ACAO[a.tipo].rotulo}: ${limpo(a.titulo)}${presenca(a).total ? ` · ${presenca(a).presentes} de ${presenca(a).total} presentes` : ""}`),
          ...e.vencidas.map((x) => `Sem ação nos últimos ${MESES_RECICLAGEM} meses: ${limpo(x)}`),
        ],
        "",
      ),
    );
  }

  if (r.cookies.ativo) {
    const k = r.cookies;
    const pc = (n: number) => (k.escolhas ? `${Math.round((n / k.escolhas) * 100)}%` : "0%");
    add("## Cookies e consentimento");
    add(
      `${pl(k.sites, "site com banner de consentimento", "sites com banner de consentimento")}. Escolhas registradas no mês: **${k.escolhas}**${k.escolhas ? ` (${pc(k.porAcao.aceitar_todos)} aceitaram todos, ${pc(k.porAcao.rejeitar)} rejeitaram os não necessários, ${pc(k.porAcao.personalizar)} escolheram por categoria)` : ""}.${k.revisaoVencida.length ? ` Revisão da lista de cookies pendente: ${k.revisaoVencida.map(limpo).join(", ")}.` : ""}`,
    );
  }

  add("## Próximos 30 dias");
  add(lista(r.proximos.map((x) => `${brCurta(x.data)} · ${x.tipo} · ${limpo(x.descricao)}`), "Nenhum prazo nos próximos 30 dias."));

  if (registro?.proximos_passos?.trim()) add("## Próximos passos", blocoLivre(registro.proximos_passos));

  add(`>> assinaturas: ${limpo(cliente.encarregado_nome) || "Encarregado"} | Alta administração`);
  return linhas.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
