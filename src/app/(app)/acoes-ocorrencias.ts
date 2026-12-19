"use server";
// Ações do tratamento de ocorrências em 6 fases (incidentes de segurança e não conformidades).
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as dados from "@/lib/dados";
import { formatarDataCurta } from "@/lib/lgpd";
import { FASES, faseAtual, avaliarRelevancia, type RegistroFase, type Resposta, type TipoOcorrencia } from "@/lib/ocorrencias";
import type { Incidente } from "@/lib/tipos";
import type { EstadoForm } from "./acoes";
import { opcional, texto } from "./formdata";

const agora = () => new Date().toISOString();
const caminho = (clienteId: string, id?: string, sufixo = "") => `/c/${clienteId}/incidentes${id ? `/${id}` : ""}${sufixo}`;
const tipoValido = (v: string): TipoOcorrencia | null => (v === "incidente" || v === "nao_conformidade" ? v : null);

/** Ocorrência conferindo que é do cliente informado no formulário. */
async function carregar(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const o = await dados.obterIncidente(texto(f, "id"));
  if (!o || o.cliente_id !== cliente_id) throw new Error("Ocorrência não encontrada.");
  return o;
}

/** Recalcula situação e campos de resumo a partir das fases. */
function sincronizar(o: Incidente): Partial<Incidente> {
  const r = (n: number, c: string) => o.fases?.[String(n)]?.respostas?.[c];
  const s = (n: number, c: string) => {
    const v = r(n, c);
    return typeof v === "string" && v ? v : null;
  };
  const campos: Partial<Incidente> = {};
  if (o.tipo === "incidente") {
    const g = s(2, "gravidade");
    if (g === "baixa" || g === "media" || g === "alta") campos.gravidade = g;
    campos.categoria = s(2, "categoria");
    const t = Number(s(2, "titulares"));
    campos.titulares_afetados = s(2, "titulares") && Number.isFinite(t) ? t : o.titulares_afetados;
    campos.dados_afetados = s(2, "dados") ?? o.dados_afetados;
    campos.risco_relevante = avaliarRelevancia(o).relevante;
    campos.comunicado_anpd_em = s(5, "comunicado_anpd_em");
    campos.comunicado_anpd = !!campos.comunicado_anpd_em;
    campos.comunicado_titulares_em = s(5, "comunicado_titulares_em");
    campos.comunicado_titulares = !!campos.comunicado_titulares_em;
  } else if (o.tipo === "nao_conformidade") {
    const g = s(2, "gravidade");
    if (g === "baixa" || g === "media" || g === "alta") campos.gravidade = g;
    campos.area = s(2, "area") ?? o.area ?? null;
  }
  const atual = faseAtual(o);
  const tocada = Object.keys(o.fases ?? {}).some((k) => /^[1-6]$/.test(k));
  if (o.nao_aplicavel || (o.tipo && atual === 7)) {
    campos.situacao = "encerrado";
    campos.encerrado_em = o.encerrado_em ?? agora();
  } else {
    campos.situacao = o.tipo && (atual > 1 || tocada) ? "em_tratamento" : "aberto";
    campos.encerrado_em = null;
  }
  return campos;
}

async function gravar(o: Incidente, campos: Partial<Incidente>) {
  const novo = { ...o, ...campos };
  await dados.atualizarIncidente(o.id, { ...campos, ...sincronizar(novo) });
  revalidatePath("/", "layout");
}

// ------------------------------------------------------------------ registro

export async function registrarOcorrencia(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  const titulo = texto(f, "titulo");
  if (!titulo) return { erro: "Descreva a ocorrência em uma linha." };
  const tipo = tipoValido(texto(f, "tipo"));
  const detectado = texto(f, "detectado_em");
  const quando = detectado ? new Date(`${detectado}T${new Date().toISOString().slice(11, 19)}Z`) : new Date();
  if (Number.isNaN(quando.getTime())) return { erro: "Data do conhecimento inválida." };
  if (quando.getTime() > Date.now() + 60_000) return { erro: "A data do conhecimento não pode estar no futuro." };
  const relatado_por = opcional(f, "relatado_por");
  const id = await dados.criarIncidente({
    cliente_id,
    titulo,
    descricao: opcional(f, "descricao"),
    detectado_em: quando.toISOString(),
    gravidade: "media",
    titulares_afetados: null,
    dados_afetados: null,
    tipo,
    relatado_por,
    fases: tipo && relatado_por ? { "1": { respostas: { quem_relatou: relatado_por }, concluida_em: null, concluida_por: null } } : {},
    acao_ids: [],
  });
  revalidatePath("/", "layout");
  redirect(caminho(cliente_id, id));
}

// ------------------------------------------------------------------- fases

function lerCampos(f: FormData, tipo: TipoOcorrencia, n: number) {
  const fase = FASES[tipo].find((x) => x.n === n);
  if (!fase) throw new Error("Fase inválida.");
  const respostas: Record<string, Resposta> = {};
  for (const c of fase.campos) {
    if (c.tipo === "confirma") respostas[c.id] = f.get(c.id) === "on";
    else if (c.tipo === "marcar") respostas[c.id] = f.getAll(c.id).map(String);
    else if (c.tipo === "porques") respostas[c.id] = f.getAll(c.id).map((v) => String(v).trim()).filter(Boolean);
    else {
      const v = texto(f, c.id);
      if (v) respostas[c.id] = v;
    }
  }
  return respostas;
}

function validarConclusao(o: Incidente, n: number, respostas: Record<string, Resposta>, fases: Record<string, RegistroFase>): string | null {
  if (faseAtual(o) < n) return `Conclua antes a fase ${faseAtual(o)}.`;
  if (o.tipo === "incidente" && n === 1 && respostas.afeta_dados !== true)
    return "Para concluir a identificação, confirme que dados pessoais foram afetados. Se não foram, reclassifique como não conformidade ou encerre como não aplicável.";
  if (o.tipo === "incidente" && n === 2 && (!respostas.categoria || !respostas.gravidade))
    return "Informe o tipo de incidente e a gravidade.";
  if (o.tipo === "incidente" && n === 5) {
    const relevante = avaliarRelevancia({ fases: { ...fases, [String(n)]: { respostas, concluida_em: null, concluida_por: null } } }).relevante;
    if (relevante && !respostas.comunicado_anpd_em) return "A análise indica risco ou dano relevante: informe a data da comunicação à ANPD.";
    if (!relevante && !respostas.comunicado_anpd_em && !respostas.sem_comunicacao) return "Registre por que não houve comunicação.";
  }
  if (o.tipo === "nao_conformidade" && n === 4 && !respostas.causa_raiz) return "Informe a causa raiz.";
  if (o.tipo === "nao_conformidade" && n === 6 && !respostas.eficaz) return "Informe o resultado da avaliação de eficácia.";
  return null;
}

export async function salvarFase(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const o = await carregar(f);
  if (!o.tipo) return { erro: "Classifique a ocorrência antes de preencher as fases." };
  if (o.nao_aplicavel) return { erro: "A ocorrência foi encerrada como não aplicável. Reabra para editar." };
  const n = Number(texto(f, "fase"));
  const concluir = texto(f, "concluir") === "1";
  const anterior = o.fases?.[String(n)];
  const respostas = { ...(anterior?.respostas ?? {}), ...lerCampos(f, o.tipo, n) };
  const fases: Record<string, RegistroFase> = { ...(o.fases ?? {}) };

  const erro = concluir ? validarConclusao(o, n, respostas, fases) : null;
  if (erro) {
    // guarda o que foi digitado, para não perder o preenchimento
    fases[String(n)] = { respostas, concluida_em: anterior?.concluida_em ?? null, concluida_por: anterior?.concluida_por ?? null };
    await gravar(o, { fases });
    return { erro };
  }

  const usuario = concluir ? await dados.usuarioAtual() : null;
  fases[String(n)] = {
    respostas,
    concluida_em: concluir ? agora() : (anterior?.concluida_em ?? null),
    concluida_por: concluir ? (usuario?.nome ?? null) : (anterior?.concluida_por ?? null),
  };

  // Ação corretiva não eficaz: volta para a fase 5, guardando o histórico da avaliação.
  let destino = concluir ? Math.min(n + 1, 6) : n;
  if (concluir && o.tipo === "nao_conformidade" && n === 6 && respostas.eficaz === "nao") {
    const historico = Array.isArray(respostas.historico) ? (respostas.historico as string[]) : [];
    const linha = `${formatarDataCurta(agora())}: não eficaz${respostas.evidencia_eficacia ? ` — ${String(respostas.evidencia_eficacia)}` : ""}`;
    fases["6"] = { respostas: { historico: [...historico, linha] }, concluida_em: null, concluida_por: null };
    const f5 = fases["5"];
    if (f5) fases["5"] = { respostas: { ...f5.respostas, implantado: false }, concluida_em: null, concluida_por: null };
    destino = 5;
  }

  await gravar(o, { fases });
  redirect(`${caminho(o.cliente_id, o.id)}?fase=${destino}`);
}

/** Reabre uma fase concluída (e as seguintes) para correção. */
export async function reabrirFase(f: FormData) {
  const o = await carregar(f);
  const n = Number(texto(f, "fase"));
  const fases: Record<string, RegistroFase> = { ...(o.fases ?? {}) };
  for (let k = n; k <= 6; k++) {
    const r = fases[String(k)];
    if (r) fases[String(k)] = { ...r, concluida_em: null, concluida_por: null };
  }
  await gravar(o, { fases, nao_aplicavel: false });
  redirect(`${caminho(o.cliente_id, o.id)}?fase=${n}`);
}

// ---------------------------------------------------------------- triagem

export async function classificarOcorrencia(f: FormData) {
  const o = await carregar(f);
  const tipo = tipoValido(texto(f, "tipo"));
  if (!tipo || tipo === o.tipo) redirect(caminho(o.cliente_id, o.id));
  // Mudar o tipo recomeça as fases; o relato inicial é aproveitado.
  const fases: Record<string, RegistroFase> = {};
  if (o.relatado_por) fases["1"] = { respostas: { quem_relatou: o.relatado_por }, concluida_em: null, concluida_por: null };
  if (o.fases?.triagem) fases.triagem = o.fases.triagem;
  await gravar(o, { tipo, fases, nao_aplicavel: false });
  redirect(`${caminho(o.cliente_id, o.id)}?fase=1`);
}

export async function encerrarNaoAplicavel(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const o = await carregar(f);
  const motivo = texto(f, "motivo");
  if (!motivo) return { erro: "Explique por que a ocorrência não se aplica." };
  const usuario = await dados.usuarioAtual();
  await gravar(o, {
    nao_aplicavel: true,
    fases: { ...(o.fases ?? {}), triagem: { respostas: { motivo }, concluida_em: agora(), concluida_por: usuario?.nome ?? null } },
  });
  redirect(caminho(o.cliente_id, o.id));
}

export async function reabrirOcorrencia(f: FormData) {
  const o = await carregar(f);
  const fases = { ...(o.fases ?? {}) };
  delete fases.triagem;
  await gravar(o, { nao_aplicavel: false, encerrado_em: null, fases });
  redirect(caminho(o.cliente_id, o.id));
}

// ----------------------------------------------------------- plano de ação

/** Envia ao plano de ação as linhas de um campo (ações corretivas ou de melhoria) ainda não enviadas. */
export async function enviarAcoesAoPlano(f: FormData) {
  const o = await carregar(f);
  if (!o.tipo) redirect(caminho(o.cliente_id, o.id));
  const n = o.tipo === "incidente" ? 6 : 5;
  const campo = o.tipo === "incidente" ? "acoes_melhoria" : "acoes";
  const registro = o.fases?.[String(n)];
  const linhas = String(registro?.respostas?.[campo] ?? "")
    .split("\n")
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
  const enviadas = new Set((registro?.respostas?.enviadas as string[] | undefined) ?? []);
  const novas = linhas.filter((l) => !enviadas.has(l));
  const prazo =
    (o.tipo === "nao_conformidade" && typeof registro?.respostas?.prazo_implantacao === "string" && registro.respostas.prazo_implantacao) ||
    new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  const ids: string[] = [];
  for (const titulo of novas) {
    ids.push(
      await dados.criarAcao({
        cliente_id: o.cliente_id,
        titulo,
        area: o.area ?? (o.tipo === "incidente" ? "Segurança da informação" : "Governança"),
        prioridade: o.gravidade,
        responsavel: null,
        prazo,
      }),
    );
  }
  if (ids.length) {
    const fases = {
      ...(o.fases ?? {}),
      [String(n)]: {
        respostas: { ...(registro?.respostas ?? {}), enviadas: [...enviadas, ...novas] },
        concluida_em: registro?.concluida_em ?? null,
        concluida_por: registro?.concluida_por ?? null,
      },
    };
    await gravar(o, { fases, acao_ids: [...(o.acao_ids ?? []), ...ids] });
  }
  redirect(`${caminho(o.cliente_id, o.id)}?fase=${n}&enviadas=${ids.length}`);
}
