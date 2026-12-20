// Transferência internacional de dados pessoais (LGPD, arts. 5º, XV, e 33 a 36; Res. CD/ANPD nº 19/2024,
// que regulamenta os mecanismos e aprovou as cláusulas-padrão contratuais). A avaliação de riscos da
// transferência é boa prática, não exigência expressa da LGPD. Perguntas e textos são próprios.
import type { Cliente, Compartilhamento, Fornecedor, Processo, Sistema, TransferenciaInternacional } from "./tipos";

export const MESES_REVISAO_TRANSFERENCIA = 12;
export const ANPD_CLAUSULAS = "https://www.gov.br/anpd";

export interface Mecanismo {
  id: string;
  rotulo: string;
  artigo: string;
  grupo: "garantias" | "hipoteses";
  /** exige instrumento assinado ou registrado (data) */
  instrumento?: string;
  orientacao: string;
}

export const MECANISMOS: Mecanismo[] = [
  { id: "clausulas_padrao", grupo: "garantias", rotulo: "Cláusulas-padrão contratuais da ANPD", artigo: "art. 33, II, b; Res. CD/ANPD nº 19/2024", instrumento: "Cláusulas-padrão incluídas no contrato em", orientacao: "Use o texto aprovado pela ANPD integralmente, sem alterar as cláusulas, preenchendo só os campos indicados. O texto oficial está no site da ANPD." },
  { id: "clausulas_especificas", grupo: "garantias", rotulo: "Cláusulas contratuais específicas aprovadas pela ANPD", artigo: "art. 33, II, a", instrumento: "Aprovação da ANPD em", orientacao: "Só quando as cláusulas-padrão não servem; dependem de aprovação prévia da ANPD." },
  { id: "normas_corporativas", grupo: "garantias", rotulo: "Normas corporativas globais aprovadas pela ANPD", artigo: "art. 33, II, c", instrumento: "Aprovação da ANPD em", orientacao: "Para transferências dentro do mesmo grupo econômico, com normas aprovadas pela ANPD." },
  { id: "certificacao", grupo: "garantias", rotulo: "Selos, certificados ou códigos de conduta", artigo: "art. 33, II, d", instrumento: "Certificado válido desde", orientacao: "Depende de regulamentação e reconhecimento pela ANPD." },
  { id: "adequacao", grupo: "hipoteses", rotulo: "País com nível de proteção adequado", artigo: "art. 33, I, e art. 34", orientacao: "Só vale para países reconhecidos em decisão de adequação da ANPD. Confira a lista vigente." },
  { id: "consentimento", grupo: "hipoteses", rotulo: "Consentimento específico e em destaque do titular", artigo: "art. 33, VIII", instrumento: "Modelo de consentimento aprovado em", orientacao: "Informar antes o caráter internacional da transferência, separado das demais finalidades." },
  { id: "contrato", grupo: "hipoteses", rotulo: "Necessária para executar contrato com o titular", artigo: "art. 33, IX, e art. 7º, V", orientacao: "A transferência precisa ser necessária para o contrato de que o titular é parte, não só conveniente." },
  { id: "obrigacao_legal", grupo: "hipoteses", rotulo: "Cumprimento de obrigação legal ou regulatória", artigo: "art. 33, IX, e art. 7º, II", orientacao: "Indique a norma que obriga a transferência." },
  { id: "exercicio_direitos", grupo: "hipoteses", rotulo: "Exercício regular de direitos em processo", artigo: "art. 33, IX, e art. 7º, VI", orientacao: "Processo judicial, administrativo ou arbitral." },
  { id: "protecao_vida", grupo: "hipoteses", rotulo: "Proteção da vida ou da incolumidade física", artigo: "art. 33, IV", orientacao: "Situações de emergência." },
  { id: "cooperacao", grupo: "hipoteses", rotulo: "Cooperação jurídica internacional ou compromisso de cooperação", artigo: "art. 33, III e VI", orientacao: "Próprio de órgãos públicos de inteligência, investigação e persecução." },
  { id: "politica_publica", grupo: "hipoteses", rotulo: "Execução de política pública ou atribuição legal do serviço público", artigo: "art. 33, VII", orientacao: "Próprio do poder público." },
  { id: "autorizacao", grupo: "hipoteses", rotulo: "Autorização específica da ANPD", artigo: "art. 33, V", instrumento: "Autorização da ANPD em", orientacao: "Pedido feito à ANPD para a transferência." },
];

export const mecanismo = (id: string | null) => MECANISMOS.find((m) => m.id === id) ?? null;

export const PERGUNTAS_TRANSFERENCIA = [
  { id: "destino", texto: "O destinatário e os países de destino, inclusive de subcontratados, estão identificados?", esperada: "sim" },
  { id: "minimos", texto: "Só os dados necessários são transferidos?", esperada: "sim" },
  { id: "instrumento", texto: "Há contrato com o destinatário que prevê proteção de dados, incidentes e devolução ou eliminação ao término?", esperada: "sim" },
  { id: "criptografia", texto: "Os dados são protegidos em trânsito e no armazenamento (criptografia, controle de acesso)?", esperada: "sim" },
  { id: "acesso_governo", texto: "A legislação do país de destino permite acesso amplo de autoridades aos dados, sem controle judicial?", esperada: "nao" },
  { id: "incidentes", texto: "O destinatário se obriga a avisar incidentes a tempo de o controlador cumprir o art. 48?", esperada: "sim" },
  { id: "direitos", texto: "O destinatário apoia o atendimento aos direitos dos titulares (art. 18)?", esperada: "sim" },
  { id: "transparencia", texto: "O titular é informado sobre a transferência e o país de destino (aviso de privacidade)?", esperada: "sim" },
  { id: "registro", texto: "A transferência está no registro das operações de tratamento (art. 37)?", esperada: "sim" },
] as const;

export const ROTULO_RESPOSTA = { sim: "Sim", parcial: "Em parte", nao: "Não" } as const;

export type SituacaoTransferencia = "regular" | "pendencias" | "sem_mecanismo";
export const SITUACOES_TRANSFERENCIA: Record<SituacaoTransferencia, { rotulo: string; tom: "ok" | "alerta" | "perigo" }> = {
  regular: { rotulo: "Regular", tom: "ok" },
  pendencias: { rotulo: "Com pendências", tom: "alerta" },
  sem_mecanismo: { rotulo: "Sem mecanismo", tom: "perigo" },
};

export function pendenciasTransferencia(t: TransferenciaInternacional): string[] {
  const p: string[] = [];
  const m = mecanismo(t.mecanismo);
  if (!m) return ["Escolher o mecanismo do art. 33 que autoriza a transferência."];
  if (m.instrumento && !t.instrumento_em) p.push(`${m.instrumento.replace(/ (em|desde)$/, "")}: informar a data.`);
  if (m.id === "consentimento" && t.dados_sensiveis) p.push("Dado sensível com consentimento: confira se o consentimento é específico para a transferência e para o dado sensível (art. 11, I).");
  if (!t.paises?.trim()) p.push("Informar o país de destino.");
  const contra = PERGUNTAS_TRANSFERENCIA.filter((q) => {
    const r = t.respostas[q.id]?.resposta;
    return !r || r !== q.esperada;
  });
  const sem = PERGUNTAS_TRANSFERENCIA.filter((q) => !t.respostas[q.id]?.resposta).length;
  if (sem) p.push(`${sem} ${sem === 1 ? "pergunta da verificação sem resposta" : "perguntas da verificação sem resposta"}.`);
  const desf = contra.length - sem;
  if (desf && !t.medidas?.trim()) p.push(`${desf} ${desf === 1 ? "ponto desfavorável sem medida" : "pontos desfavoráveis sem medida"} indicada.`);
  if (!t.avaliado_em) p.push("Registrar a data da avaliação.");
  return p;
}

export function situacaoTransferencia(t: TransferenciaInternacional): SituacaoTransferencia {
  if (!mecanismo(t.mecanismo)) return "sem_mecanismo";
  return pendenciasTransferencia(t).length ? "pendencias" : "regular";
}

export const linhasMedidas = (s: string | null) =>
  (s ?? "")
    .split("\n")
    .map((l) => l.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);
export const tituloAcaoMedida = (l: string) => `Transferência internacional: ${l.replace(/\.$/, "")}`;

// ---------------------------------------------------------------------------------------------
// Indícios no registro: operações, sistemas e uso compartilhado que apontam para o exterior

export interface Indicio {
  chave: string;
  origem: "processo" | "sistema" | "compartilhamento";
  titulo: string;
  detalhe: string;
  processo_id: string | null;
  sistema_id: string | null;
  destinatario: string | null;
}

const exterior = (local: string | null) => !!local && !/^\s*(brasil|brazil|br|nacional|local)\b/i.test(local.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));

export function indicios(processos: Processo[], sistemas: Sistema[], compartilhamentos: Compartilhamento[]): Indicio[] {
  const r: Indicio[] = [];
  for (const p of processos)
    if (p.transferencia_internacional)
      r.push({ chave: `processo-${p.id}`, origem: "processo", titulo: p.nome, detalhe: p.compartilhamento ? `Destino no registro: ${p.compartilhamento}` : "Marcada com transferência internacional", processo_id: p.id, sistema_id: null, destinatario: p.compartilhamento });
  for (const s of sistemas)
    if (exterior(s.localizacao))
      r.push({ chave: `sistema-${s.id}`, origem: "sistema", titulo: s.nome, detalhe: `Dados armazenados em: ${s.localizacao}`, processo_id: null, sistema_id: s.id, destinatario: s.responsavel_ambiente ?? s.nome });
  for (const c of compartilhamentos)
    if (c.internacional)
      r.push({ chave: `compartilhamento-${c.id}`, origem: "compartilhamento", titulo: `Uso compartilhado com ${c.destino}`, detalhe: c.dados ?? "Dados não informados", processo_id: c.processo_id, sistema_id: null, destinatario: c.destino });
  return r;
}

/** Indícios ainda não cobertos por uma transferência registrada. */
export function indiciosSemRegistro(lista: Indicio[], transferencias: TransferenciaInternacional[]) {
  return lista.filter(
    (i) =>
      !transferencias.some(
        (t) => (i.sistema_id && t.sistema_id === i.sistema_id) || (i.origem === "processo" && i.processo_id && t.processo_ids.includes(i.processo_id)) || (i.origem === "compartilhamento" && i.destinatario && t.destinatario.toLowerCase() === i.destinatario.toLowerCase()),
      ),
  );
}

// ---------------------------------------------------------------------------------------------

const br = (d: string | null) => (d ? d.slice(0, 10).split("-").reverse().join("/") : "—");

export function textoTransferencia(t: TransferenciaInternacional, cliente: Cliente, processos: Processo[], fornecedor: Fornecedor | null, sistema: Sistema | null): string {
  const m = mecanismo(t.mecanismo);
  const ps = processos.filter((p) => t.processo_ids.includes(p.id));
  const l: string[] = [];
  const add = (...x: string[]) => l.push(...x.filter((y) => y !== ""), "");
  add("# Registro de transferência internacional de dados pessoais");
  add(`**${t.destinatario}** · ${t.paises ?? "[[país de destino]]"}`);
  add("## 1. Identificação");
  add(
    `- Exportador: ${cliente.razao_social}${cliente.cnpj ? `, CNPJ ${cliente.cnpj}` : ""} (controlador)`,
    `- Destinatário: ${t.destinatario}${t.papel_destinatario ? ` (${t.papel_destinatario})` : ""}${fornecedor ? `, cadastrado como ${fornecedor.nome}` : ""}`,
    sistema ? `- Sistema: ${sistema.nome}${sistema.hospedagem ? ` (${sistema.hospedagem.toLowerCase()})` : ""}` : "",
    `- País de destino: ${t.paises ?? "[[país]]"}`,
    `- Operações de tratamento: ${ps.map((p) => p.nome).join("; ") || "[[operações]]"}`,
    `- Encarregado: ${cliente.encarregado_nome ?? "[[encarregado]]"}`,
  );
  add("## 2. Descrição da transferência");
  add(
    `- Dados pessoais: ${t.dados ?? "[[dados transferidos]]"}${t.dados_sensiveis ? " (inclui dados pessoais sensíveis)" : ""}`,
    `- Finalidade: ${t.finalidade ?? "[[finalidade]]"}`,
    `- Titulares: ${[...new Set(ps.flatMap((p) => p.categorias_titulares))].join(", ").toLowerCase() || "[[titulares]]"}`,
  );
  add("## 3. Mecanismo de transferência (art. 33)");
  add(
    m ? `**${m.rotulo}** (${m.artigo}).` : "[[mecanismo do art. 33]]",
    m?.instrumento ? `${m.instrumento}: ${t.instrumento_em ? br(t.instrumento_em) : "[[data]]"}.` : "",
    t.mecanismo_detalhe ?? "",
    m?.orientacao ?? "",
  );
  add("## 4. Verificação da transferência");
  for (const q of PERGUNTAS_TRANSFERENCIA) {
    const r = t.respostas[q.id];
    add(`- ${q.texto} **${r?.resposta ? ROTULO_RESPOSTA[r.resposta] : "[[sem resposta]]"}**${r?.resposta && r.resposta !== q.esperada ? " · ponto de atenção" : ""}${r?.observacao ? `. ${r.observacao}` : ""}`);
  }
  add("## 5. Medidas adicionais");
  add(linhasMedidas(t.medidas).map((x) => `- ${x}`).join("\n") || "Nenhuma medida adicional.");
  add("## 6. Conclusão");
  add(
    `Situação: **${SITUACOES_TRANSFERENCIA[situacaoTransferencia(t)].rotulo.toLowerCase()}**.`,
    t.conclusao ?? "",
    `Avaliado em ${br(t.avaliado_em)}${t.avaliado_por ? ` por ${t.avaliado_por}` : ""}. Próxima revisão: ${br(t.proxima_revisao)}.`,
  );
  return l.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
