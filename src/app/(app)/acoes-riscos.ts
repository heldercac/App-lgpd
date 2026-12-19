"use server";
// Ações da gestão de riscos: tratar um risco, registrar a decisão da diretoria e levar a ação ao plano.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { atualizarProcesso, criarAcao, obterCliente, obterProcesso } from "@/lib/dados";
import { compartilhamentos, fornecedores, riscos, sistemas } from "@/lib/dados/inventario";
import { nivel } from "@/lib/risco";
import { ROTULO_ORIGEM, chaveRisco, lerChave } from "@/lib/riscos";
import type { AnaliseRisco, OrigemRisco, RespostaRisco, TratamentoRisco } from "@/lib/tipos";
import type { EstadoForm } from "./acoes";
import { nota, opcional, texto } from "./formdata";

const RESPOSTAS = new Set(["mitigar", "aceitar", "transferir", "evitar"]);
const agora = () => new Date().toISOString();

/** Registro de origem do risco, conferindo que é do cliente. */
async function origemDoRisco(clienteId: string, origem: OrigemRisco, id: string): Promise<{ titulo: string; area: string | null; analise: Partial<AnaliseRisco> } | null> {
  const confere = <T extends { cliente_id: string }>(r: T | null) => (r && r.cliente_id === clienteId ? r : null);
  switch (origem) {
    case "processo": {
      const p = confere(await obterProcesso(id));
      return p && { titulo: p.nome, area: p.area, analise: p };
    }
    case "compartilhamento": {
      const c = confere(await compartilhamentos.obter(id));
      return c && { titulo: `Uso compartilhado com ${c.destino}`, area: c.origem, analise: c };
    }
    case "sistema": {
      const s = confere(await sistemas.obter(id));
      return s && { titulo: s.nome, area: s.responsavel_operacao, analise: s };
    }
    case "fornecedor": {
      const f = confere(await fornecedores.obter(id));
      return f && { titulo: f.nome, area: f.area, analise: f };
    }
    default:
      return null;
  }
}

async function gravarNaOrigem(origem: OrigemRisco, id: string, campos: AnaliseRisco) {
  if (origem === "processo") {
    // a operação de tratamento também guarda o nível (baixo, médio, alto) usado nas listas
    const n = nivel(campos.impacto, campos.probabilidade);
    await atualizarProcesso(id, n ? { ...campos, risco: n } : campos);
  } else if (origem === "compartilhamento") await compartilhamentos.atualizar(id, campos);
  else if (origem === "sistema") await sistemas.atualizar(id, campos);
  else if (origem === "fornecedor") await fornecedores.atualizar(id, campos);
}

/** Localiza o tratamento já gravado para a chave (pode não existir ainda). */
async function tratamentoDaChave(clienteId: string, chave: string) {
  const c = lerChave(chave);
  if (!c) throw new Error("Risco não encontrado.");
  const lista = await riscos.listar(clienteId);
  if (c.origem === "avulso") {
    const t = lista.find((x) => x.id === c.id && x.origem === "avulso");
    if (!t) throw new Error("Risco não encontrado.");
    return { ...c, tratamento: t };
  }
  return { ...c, tratamento: lista.find((x) => x.origem === c.origem && x.origem_id === c.id) ?? null };
}

const vazio = (cliente_id: string, origem: OrigemRisco, origem_id: string | null): Omit<TratamentoRisco, "id"> => ({
  cliente_id, origem, origem_id, titulo: null, area: null, risco_descricao: null, impacto: null, probabilidade: null,
  acao_controle: null, acao_prazo: null, acao_responsavel: null, resposta: null, residual_impacto: null, residual_probabilidade: null,
  justificativa: null, decisao: null, decidido_por: null, decidido_em: null, observacao_decisao: null, acao_id: null, atualizado_em: agora(),
});

const caminho = (clienteId: string, chave?: string) => `/c/${clienteId}/riscos${chave ? `/${chave}` : ""}`;

export async function salvarTratamento(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  const chave = texto(f, "chave");
  const { origem, id, tratamento } = await tratamentoDaChave(cliente_id, chave);

  const analise: AnaliseRisco = {
    risco_descricao: opcional(f, "risco_descricao"),
    impacto: nota(f, "impacto"),
    probabilidade: nota(f, "probabilidade"),
    acao_controle: opcional(f, "acao_controle"),
    acao_prazo: opcional(f, "acao_prazo"),
    acao_responsavel: opcional(f, "acao_responsavel"),
  };
  if (!analise.impacto || !analise.probabilidade) return { erro: "Informe o impacto e a probabilidade do risco inerente." };
  const resposta = RESPOSTAS.has(texto(f, "resposta")) ? (texto(f, "resposta") as RespostaRisco) : null;
  const residual_impacto = nota(f, "residual_impacto");
  const residual_probabilidade = nota(f, "residual_probabilidade");
  if (!!residual_impacto !== !!residual_probabilidade) return { erro: "Informe impacto e probabilidade do risco residual, ou deixe os dois em branco." };
  if (resposta && resposta !== "aceitar" && !analise.acao_controle) return { erro: "Descreva a ação de tratamento." };

  // Mudou o que a diretoria avaliou? A decisão anterior deixa de valer.
  const mudou =
    !tratamento ||
    tratamento.resposta !== resposta ||
    tratamento.residual_impacto !== residual_impacto ||
    tratamento.residual_probabilidade !== residual_probabilidade;
  const decisao = mudou
    ? { decisao: null, decidido_por: null, decidido_em: null, observacao_decisao: null }
    : {};

  const campos = {
    resposta,
    residual_impacto,
    residual_probabilidade,
    justificativa: opcional(f, "justificativa"),
    ...decisao,
    atualizado_em: agora(),
  };

  if (origem === "avulso") {
    const titulo = texto(f, "titulo");
    if (!titulo) return { erro: "Informe o título do risco." };
    await riscos.atualizar(id, { ...campos, ...analise, titulo, area: opcional(f, "area") });
  } else {
    if (!(await origemDoRisco(cliente_id, origem, id))) return { erro: "Registro de origem não encontrado." };
    await gravarNaOrigem(origem, id, analise);
    if (tratamento) await riscos.atualizar(tratamento.id, campos);
    else await riscos.criar({ ...vazio(cliente_id, origem, id), ...campos });
  }
  revalidatePath(`/c/${cliente_id}`, "layout");
  redirect(caminho(cliente_id, chave));
}

export async function criarRiscoAvulso(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  if (!(await obterCliente(cliente_id))) return { erro: "Cliente não encontrado." };
  const titulo = texto(f, "titulo");
  if (!titulo) return { erro: "Informe o título do risco." };
  const impacto = nota(f, "impacto");
  const probabilidade = nota(f, "probabilidade");
  if (!impacto || !probabilidade) return { erro: "Informe o impacto e a probabilidade." };
  const t = await riscos.criar({
    ...vazio(cliente_id, "avulso", null),
    titulo,
    area: opcional(f, "area"),
    risco_descricao: opcional(f, "risco_descricao"),
    impacto,
    probabilidade,
    acao_controle: opcional(f, "acao_controle"),
    acao_prazo: opcional(f, "acao_prazo"),
    acao_responsavel: opcional(f, "acao_responsavel"),
  });
  revalidatePath(`/c/${cliente_id}`, "layout");
  redirect(caminho(cliente_id, chaveRisco("avulso", t.id)));
}

/** Decisão da diretoria sobre o risco residual acima de baixo. */
export async function registrarDecisao(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  const chave = texto(f, "chave");
  const { tratamento } = await tratamentoDaChave(cliente_id, chave);
  if (!tratamento) return { erro: "Salve o tratamento do risco antes." };
  const decisao = texto(f, "decisao");
  if (decisao !== "aceito" && decisao !== "rejeitado") return { erro: "Escolha a decisão." };
  const decidido_por = texto(f, "decidido_por");
  if (!decidido_por) return { erro: "Informe quem decidiu (nome e cargo)." };
  const decidido_em = texto(f, "decidido_em");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(decidido_em)) return { erro: "Informe a data." };
  await riscos.atualizar(tratamento.id, { decisao, decidido_por, decidido_em, observacao_decisao: opcional(f, "observacao_decisao"), atualizado_em: agora() });
  revalidatePath(`/c/${cliente_id}`, "layout");
  redirect(caminho(cliente_id, chave));
}

/** Leva a ação de tratamento ao plano de ação do cliente. */
export async function enviarAoPlano(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const chave = texto(f, "chave");
  const { origem, id, tratamento } = await tratamentoDaChave(cliente_id, chave);
  const fonte = origem === "avulso" ? null : await origemDoRisco(cliente_id, origem, id);
  const analise = origem === "avulso" ? tratamento! : fonte?.analise;
  if (!analise?.acao_controle) throw new Error("O risco não tem ação de tratamento.");
  const n = nivel(analise.impacto, analise.probabilidade);
  const acaoId = await criarAcao({
    cliente_id,
    titulo: analise.acao_controle,
    area: (origem === "avulso" ? tratamento!.area : fonte?.area) ?? ROTULO_ORIGEM[origem],
    prioridade: n === "alto" ? "alta" : n === "medio" ? "media" : "baixa",
    responsavel: analise.acao_responsavel ?? null,
    prazo: analise.acao_prazo ?? null,
  });
  if (tratamento) await riscos.atualizar(tratamento.id, { acao_id: acaoId, atualizado_em: agora() });
  else await riscos.criar({ ...vazio(cliente_id, origem, id), acao_id: acaoId });
  revalidatePath(`/c/${cliente_id}`, "layout");
  redirect(caminho(cliente_id, chave));
}

export async function excluirRiscoAvulso(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const { origem, tratamento } = await tratamentoDaChave(cliente_id, texto(f, "chave"));
  if (origem !== "avulso" || !tratamento) throw new Error("Só riscos avulsos podem ser excluídos aqui.");
  await riscos.excluir(tratamento.id);
  revalidatePath(`/c/${cliente_id}`, "layout");
  redirect(caminho(cliente_id));
}
