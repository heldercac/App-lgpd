"use server";
// Ações do registro das operações de tratamento (art. 37): sistemas, operadores, uso compartilhado e importação de planilha.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarAvaliacao, listarProcessos, obterCliente } from "@/lib/dados";
import { lerPapel } from "@/lib/agentes";
import { compartilhamentos, excluirProcesso, fornecedores, gravarLote, sistemas } from "@/lib/dados/inventario";
import { interpretarPlanilha, type ResumoImportacao } from "@/lib/inventario/importar-planilha";
import { lerXlsx } from "@/lib/inventario/xlsx";
import { interpretarClassificacao, type ResumoClassificacao } from "@/lib/inventario/importar-classificacao";
import { CONTROLES, type Controles, type SituacaoControle } from "@/lib/controles";
import type { EstadoForm } from "./acoes";
import { lerRisco, opcional, texto } from "./formdata";

const voltar = (clienteId: string, aba: string) => {
  revalidatePath(`/c/${clienteId}`, "layout");
  redirect(`/c/${clienteId}/inventario${aba}`);
};

/** Confere se o registro pertence ao cliente informado no formulário. */
async function doCliente<T extends { cliente_id: string }>(registro: Promise<T | null>, clienteId: string) {
  const r = await registro;
  if (!r || r.cliente_id !== clienteId) throw new Error("Registro não encontrado.");
  return r;
}

export async function salvarSistema(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  const id = opcional(f, "id") ?? undefined;
  const nome = texto(f, "nome");
  if (!nome) return { erro: "Informe o nome do sistema." };
  if (id) await doCliente(sistemas.obter(id), cliente_id);
  await sistemas.salvar(
    {
      cliente_id,
      nome,
      hospedagem: opcional(f, "hospedagem"),
      certificacoes: opcional(f, "certificacoes"),
      responsavel_ambiente: opcional(f, "responsavel_ambiente"),
      responsavel_operacao: opcional(f, "responsavel_operacao"),
      localizacao: opcional(f, "localizacao"),
      observacoes: opcional(f, "observacoes"),
      ...lerRisco(f),
    },
    id,
  );
  voltar(cliente_id, "/sistemas");
  return null;
}

export async function salvarFornecedor(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  const id = opcional(f, "id") ?? undefined;
  const nome = texto(f, "nome");
  if (!nome) return { erro: "Informe o nome da empresa." };
  const email = opcional(f, "encarregado_email");
  if (email && !email.includes("@")) return { erro: "E-mail do encarregado inválido." };
  if (id) await doCliente(fornecedores.obter(id), cliente_id);
  await fornecedores.salvar(
    {
      cliente_id,
      nome,
      papel: lerPapel(texto(f, "papel")),
      razao_social: opcional(f, "razao_social"),
      cnpj: opcional(f, "cnpj"),
      contrato: opcional(f, "contrato"),
      area: opcional(f, "area"),
      objeto: opcional(f, "objeto"),
      inicio: opcional(f, "inicio"),
      vigencia: opcional(f, "vigencia"),
      renovacao: opcional(f, "renovacao"),
      criticidade: opcional(f, "criticidade"),
      tipos_dados: opcional(f, "tipos_dados"),
      comentarios: opcional(f, "comentarios"),
      encarregado_nome: opcional(f, "encarregado_nome"),
      encarregado_email: email,
      qualificacao_tipo: opcional(f, "qualificacao_tipo"),
      qualificacao_data: opcional(f, "qualificacao_data"),
      qualificacao_resultado: opcional(f, "qualificacao_resultado"),
      ...lerRisco(f),
    },
    id,
  );
  voltar(cliente_id, "/fornecedores");
  return null;
}

export async function salvarCompartilhamento(_e: EstadoForm, f: FormData): Promise<EstadoForm> {
  const cliente_id = texto(f, "cliente_id");
  const id = opcional(f, "id") ?? undefined;
  const destino = texto(f, "destino");
  if (!destino) return { erro: "Informe o destinatário." };
  if (id) await doCliente(compartilhamentos.obter(id), cliente_id);
  await compartilhamentos.salvar(
    {
      cliente_id,
      processo_id: opcional(f, "processo_id"),
      origem: opcional(f, "origem"),
      destino,
      dados: opcional(f, "dados"),
      dados_sensiveis: f.get("dados_sensiveis") === "on",
      meio: opcional(f, "meio"),
      volume: opcional(f, "volume"),
      frequencia: opcional(f, "frequencia"),
      metodo: opcional(f, "metodo"),
      internacional: f.get("internacional") === "on",
      observacoes: opcional(f, "observacoes"),
      ...lerRisco(f),
    },
    id,
  );
  voltar(cliente_id, "/compartilhamentos");
  return null;
}

const TABELAS = { sistemas, fornecedores, compartilhamentos };

export async function excluirRegistro(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const tabela = texto(f, "tabela") as keyof typeof TABELAS;
  const id = texto(f, "id");
  if (!TABELAS[tabela]) throw new Error("Tabela inválida.");
  await doCliente<{ cliente_id: string }>(TABELAS[tabela].obter(id) as Promise<{ cliente_id: string } | null>, cliente_id);
  await TABELAS[tabela].excluir(id);
  voltar(cliente_id, `/${tabela}`);
}

export async function excluirSistema(f: FormData) {
  f.set("tabela", "sistemas");
  await excluirRegistro(f);
}
export async function excluirFornecedor(f: FormData) {
  f.set("tabela", "fornecedores");
  await excluirRegistro(f);
}
export async function excluirCompartilhamento(f: FormData) {
  f.set("tabela", "compartilhamentos");
  await excluirRegistro(f);
}

export async function excluirProcessoAcao(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const id = texto(f, "id");
  const processos = await listarProcessos(cliente_id);
  if (!processos.some((p) => p.id === id)) throw new Error("Processo não encontrado.");
  await excluirProcesso(id);
  voltar(cliente_id, "");
}

// ------------------------------------------------- medidas de segurança (art. 46)

export async function salvarControles(_e: { erro?: string; aviso?: string } | null, f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const sistema = await doCliente(sistemas.obter(texto(f, "id")), cliente_id);
  let bruto: unknown;
  try {
    bruto = JSON.parse(texto(f, "controles") || "{}");
  } catch {
    return { erro: "Não consegui ler as avaliações." };
  }
  const validos = new Set(CONTROLES.map((c) => c.codigo));
  const situacoes = new Set(["atende", "parcial", "nao", "na"]);
  const controles: Controles = {};
  for (const [cod, v] of Object.entries((bruto ?? {}) as Record<string, { situacao?: unknown; descricao?: unknown }>)) {
    if (!validos.has(cod) || typeof v !== "object" || !v) continue;
    const situacao = situacoes.has(String(v.situacao)) ? (v.situacao as SituacaoControle) : null;
    const descricao = typeof v.descricao === "string" ? v.descricao.trim().slice(0, 2000) : "";
    if (situacao || descricao) controles[cod] = descricao ? { situacao, descricao } : { situacao };
  }
  await sistemas.atualizar(sistema.id, { controles });
  revalidatePath(`/c/${cliente_id}`, "layout");
  return { aviso: `Salvo às ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" })}.` };
}

// ------------------------------------------------------- gestão de operadores

/** Cria a avaliação por questionário do operador e abre a tela para responder ou copiar o link. */
export async function avaliarOperador(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const operador = await doCliente(fornecedores.obter(texto(f, "id")), cliente_id);
  const avaliacao = await criarAvaliacao({
    cliente_id,
    fornecedor_id: operador.id,
    modelo: "avaliacao-operador",
    titulo: `Avaliação de operador — ${operador.nome}`,
    respondente_nome: operador.encarregado_nome,
    respondente_email: operador.encarregado_email,
  });
  revalidatePath(`/c/${cliente_id}`, "layout");
  redirect(`/c/${cliente_id}/diagnosticos/${avaliacao.id}`);
}

/** Registra as datas de envio e de assinatura do aditivo de proteção de dados. */
export async function registrarAditivo(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  const operador = await doCliente(fornecedores.obter(texto(f, "id")), cliente_id);
  await fornecedores.atualizar(operador.id, {
    aditivo_enviado_em: opcional(f, "aditivo_enviado_em"),
    aditivo_assinado_em: opcional(f, "aditivo_assinado_em"),
  });
  revalidatePath(`/c/${cliente_id}`, "layout");
  redirect(`/c/${cliente_id}/inventario/fornecedores/${operador.id}`);
}

// ------------------------------------------------------------ importação

export type RespostaImportacao = { erro?: string; resumo?: ResumoImportacao; importado?: boolean };

async function lerPlanilha(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  if (!(await obterCliente(cliente_id))) return { erro: "Cliente não encontrado." } as const;
  const arquivo = f.get("arquivo");
  if (!(arquivo instanceof File) || arquivo.size === 0) return { erro: "Escolha o arquivo da planilha." } as const;
  if (!/\.xlsx$/i.test(arquivo.name)) return { erro: "Envie a planilha no formato .xlsx (Excel 2007 ou mais novo)." } as const;
  if (arquivo.size > 8 * 1024 * 1024) return { erro: "Arquivo maior que 8 MB." } as const;
  try {
    const abas = lerXlsx(new Uint8Array(await arquivo.arrayBuffer()));
    const [processos, listaSistemas, listaFornecedores] = await Promise.all([
      listarProcessos(cliente_id),
      sistemas.listar(cliente_id),
      fornecedores.listar(cliente_id),
    ]);
    return { cliente_id, ...interpretarPlanilha(abas, cliente_id, { processos, sistemas: listaSistemas, fornecedores: listaFornecedores }) };
  } catch (e) {
    console.error(e);
    return { erro: "Não consegui ler a planilha. Confira se é um arquivo .xlsx válido e sem senha." } as const;
  }
}

/** Primeiro passo: lê a planilha e devolve o que seria importado, sem gravar nada. */
export async function analisarPlanilha(f: FormData): Promise<RespostaImportacao> {
  const r = await lerPlanilha(f);
  if ("erro" in r) return { erro: r.erro };
  return { resumo: r.resumo };
}

/** Segundo passo: lê de novo e grava. */
export async function importarPlanilha(f: FormData): Promise<RespostaImportacao> {
  const r = await lerPlanilha(f);
  if ("erro" in r) return { erro: r.erro };
  const n = r.resumo.novos;
  if (n.processos + n.sistemas + n.fornecedores + n.compartilhamentos + r.lote.controlesExistentes.length === 0)
    return { erro: "Não há nada novo para importar." };
  await gravarLote(r.lote);
  revalidatePath(`/c/${r.cliente_id}`, "layout");
  return { resumo: r.resumo, importado: true };
}

// ------------------------------------------- classificação das medidas de segurança

export type RespostaClassificacao = { erro?: string; resumo?: ResumoClassificacao; importado?: boolean };

async function lerClassificacao(f: FormData) {
  const cliente_id = texto(f, "cliente_id");
  if (!(await obterCliente(cliente_id))) return { erro: "Cliente não encontrado." } as const;
  const arquivo = f.get("arquivo");
  if (!(arquivo instanceof File) || arquivo.size === 0) return { erro: "Escolha o arquivo da planilha." } as const;
  if (!/\.xlsx$/i.test(arquivo.name)) return { erro: "Envie a planilha no formato .xlsx (Excel 2007 ou mais novo)." } as const;
  if (arquivo.size > 8 * 1024 * 1024) return { erro: "Arquivo maior que 8 MB." } as const;
  try {
    const abas = lerXlsx(new Uint8Array(await arquivo.arrayBuffer()));
    const r = interpretarClassificacao(abas, await sistemas.listar(cliente_id), f.get("usar_sugestao") === "on");
    if ("erro" in r) return { erro: r.erro } as const;
    return { cliente_id, resumo: r.resumo, atualizados: r.atualizados };
  } catch (e) {
    console.error(e);
    return { erro: "Não consegui ler a planilha. Confira se é um arquivo .xlsx válido e sem senha." } as const;
  }
}

/** Primeiro passo: mostra o que muda, sem gravar. */
export async function analisarClassificacao(f: FormData): Promise<RespostaClassificacao> {
  const r = await lerClassificacao(f);
  if ("erro" in r) return { erro: r.erro };
  return { resumo: r.resumo };
}

/** Segundo passo: grava a situação de cada controle, mantendo as descrições existentes. */
export async function importarClassificacao(f: FormData): Promise<RespostaClassificacao> {
  const r = await lerClassificacao(f);
  if ("erro" in r) return { erro: r.erro };
  if (r.atualizados.size === 0) return { erro: "A planilha não muda nenhuma classificação." };
  for (const [id, controles] of r.atualizados) await sistemas.atualizar(id, { controles });
  revalidatePath(`/c/${r.cliente_id}`, "layout");
  return { resumo: r.resumo, importado: true };
}
