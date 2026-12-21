import "server-only";
// Sistemas, operadores (tabela fornecedores) e uso compartilhado (tabela compartilhamentos) do registro das operações,
// e a gravação em lote usada pela importação da planilha.
import { MODO_DEMO } from "../supabase/config";
import { criarClienteSupabase } from "../supabase/servidor";
import type { Controles } from "../controles";
import type { Compartilhamento, Documento, Fornecedor, NovoProcesso, Processo, Sistema, TratamentoRisco, RelatorioMensal, RevisaoRiscos, RelatorioImpacto, AvaliacaoLegitimoInteresse, TransferenciaInternacional, AcaoEducativa, SiteCookies } from "../tipos";
import { baseDemo, type BaseDemo } from "./demo";
import { historicoDemo } from "./equipe";

type Tabela = "sistemas" | "fornecedores" | "compartilhamentos" | "documentos" | "riscos" | "relatorios_mensais" | "revisoes_riscos" | "relatorios_impacto" | "avaliacoes_legitimo_interesse" | "transferencias_internacionais" | "acoes_educativas" | "sites_cookies";
type Registro = { id: string; cliente_id: string };

function verificar<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
}

/** Operações básicas de uma tabela que pertence a um cliente. */
function tabelaDoCliente<T extends Registro>(tabela: Tabela, ordem: keyof T & string) {
  const memoria = () => baseDemo()[tabela] as unknown as T[];
  return {
    async listar(clienteId: string): Promise<T[]> {
      if (MODO_DEMO) return memoria().filter((r) => r.cliente_id === clienteId).sort((a, b) => String(a[ordem] ?? "").localeCompare(String(b[ordem] ?? "")));
      const sb = await criarClienteSupabase();
      return verificar(await sb.from(tabela).select("*").eq("cliente_id", clienteId).order(ordem));
    },
    async obter(id: string): Promise<T | null> {
      if (MODO_DEMO) return memoria().find((r) => r.id === id) ?? null;
      const sb = await criarClienteSupabase();
      return verificar(await sb.from(tabela).select("*").eq("id", id).maybeSingle());
    },
    async salvar(dados: Omit<T, "id">, id?: string): Promise<void> {
      if (MODO_DEMO) {
        const lista = memoria();
        if (id) {
          const i = lista.findIndex((r) => r.id === id);
          if (i >= 0) {
            const antes = { ...lista[i] };
            lista[i] = { ...lista[i], ...dados };
            await historicoDemo(tabela, antes, lista[i]);
          }
        } else {
          const novo = { ...dados, id: crypto.randomUUID() } as T;
          lista.push(novo);
          await historicoDemo(tabela, null, novo);
        }
        return;
      }
      const sb = await criarClienteSupabase();
      const linha = dados as Record<string, unknown>;
      if (id) verificar(await sb.from(tabela).update(linha).eq("id", id));
      else verificar(await sb.from(tabela).insert(linha));
    },
    /** Cria e devolve o registro com o id gerado. */
    async criar(dados: Omit<T, "id">): Promise<T> {
      if (MODO_DEMO) {
        const novo = { ...dados, id: crypto.randomUUID() } as T;
        memoria().push(novo);
        await historicoDemo(tabela, null, novo);
        return novo;
      }
      const sb = await criarClienteSupabase();
      return verificar(await sb.from(tabela).insert(dados as Record<string, unknown>).select("*").single()) as T;
    },
    /** Altera só os campos informados. */
    async atualizar(id: string, campos: Partial<Omit<T, "id" | "cliente_id">>): Promise<void> {
      if (MODO_DEMO) {
        const r = memoria().find((x) => x.id === id);
        if (r) {
          const antes = { ...r };
          Object.assign(r, campos);
          await historicoDemo(tabela, antes, r);
        }
        return;
      }
      const sb = await criarClienteSupabase();
      verificar(await sb.from(tabela).update(campos as Record<string, unknown>).eq("id", id));
    },
    async excluir(id: string): Promise<void> {
      if (MODO_DEMO) {
        const lista = memoria();
        const i = lista.findIndex((r) => r.id === id);
        if (i >= 0) {
          const [antes] = lista.splice(i, 1);
          await historicoDemo(tabela, antes, null);
        }
        return;
      }
      const sb = await criarClienteSupabase();
      verificar(await sb.from(tabela).delete().eq("id", id));
    },
  };
}

export const sistemas = tabelaDoCliente<Sistema>("sistemas", "nome");
export const fornecedores = tabelaDoCliente<Fornecedor>("fornecedores", "nome");
export const compartilhamentos = tabelaDoCliente<Compartilhamento>("compartilhamentos", "destino");
export const documentos = tabelaDoCliente<Documento>("documentos", "titulo");
export const riscos = tabelaDoCliente<TratamentoRisco>("riscos", "atualizado_em");
export const relatoriosMensais = tabelaDoCliente<RelatorioMensal>("relatorios_mensais", "mes");
export const revisoesRiscos = tabelaDoCliente<RevisaoRiscos>("revisoes_riscos", "realizada_em");
export const relatoriosImpacto = tabelaDoCliente<RelatorioImpacto>("relatorios_impacto", "titulo");
export const avaliacoesLegitimo = tabelaDoCliente<AvaliacaoLegitimoInteresse>("avaliacoes_legitimo_interesse", "titulo");
export const transferencias = tabelaDoCliente<TransferenciaInternacional>("transferencias_internacionais", "destinatario");
export const sitesCookies = tabelaDoCliente<SiteCookies>("sites_cookies", "nome");
export const acoesEducativas = tabelaDoCliente<AcaoEducativa>("acoes_educativas", "data");

export async function excluirProcesso(id: string) {
  if (MODO_DEMO) {
    const base = baseDemo();
    base.processos = base.processos.filter((p) => p.id !== id);
    base.compartilhamentos.forEach((c) => c.processo_id === id && (c.processo_id = null));
    return;
  }
  const sb = await criarClienteSupabase();
  verificar(await sb.from("processos").delete().eq("id", id));
}

// ----------------------------------------------------------- importação

export interface LoteImportacao {
  sistemas: (Omit<Sistema, "id"> & { chave: string })[];
  fornecedores: (Omit<Fornecedor, "id"> & { chave: string })[];
  /** sistemas e fornecedores vêm como nomes; viram ids na gravação */
  processos: (NovoProcesso & { chave: string; nomes_sistemas: string[]; nomes_fornecedores: string[] })[];
  /** processo vem pela chave do processo importado */
  compartilhamentos: (Omit<Compartilhamento, "id" | "processo_id"> & { chave_processo: string | null })[];
  /** chave normalizada → id dos registros que o cliente já tinha antes da importação */
  existentes: { sistemas: Record<string, string>; fornecedores: Record<string, string>; processos: Record<string, string> };
  /** Medidas de segurança acrescentadas a sistemas que já existiam */
  controlesExistentes: { id: string; controles: Controles }[];
}

/** Grava o lote em ordem (sistemas e fornecedores, processos, compartilhamentos) ligando as referências. */
export async function gravarLote(lote: LoteImportacao) {
  for (const s of lote.controlesExistentes) await sistemas.atualizar(s.id, { controles: s.controles });
  const idsSistemas = new Map<string, string>(Object.entries(lote.existentes.sistemas));
  const idsFornecedores = new Map<string, string>(Object.entries(lote.existentes.fornecedores));
  const idsProcessos = new Map<string, string>();
  const agora = new Date().toISOString();
  const sem = <T extends { chave?: string }>(o: T) => {
    const copia = { ...o } as Record<string, unknown>;
    delete copia.chave;
    return copia;
  };

  if (MODO_DEMO) {
    const base: BaseDemo = baseDemo();
    for (const s of lote.sistemas) {
      const id = crypto.randomUUID();
      idsSistemas.set(s.chave, id);
      base.sistemas.push({ ...(sem(s) as Omit<Sistema, "id">), id });
    }
    for (const f of lote.fornecedores) {
      const id = crypto.randomUUID();
      idsFornecedores.set(f.chave, id);
      base.fornecedores.push({ ...(sem(f) as Omit<Fornecedor, "id">), id });
    }
  } else {
    const sb = await criarClienteSupabase();
    if (lote.sistemas.length) {
      const criados = verificar(await sb.from("sistemas").insert(lote.sistemas.map(sem)).select("id")) as { id: string }[];
      criados.forEach((c, i) => idsSistemas.set(lote.sistemas[i].chave, c.id));
    }
    if (lote.fornecedores.length) {
      const criados = verificar(await sb.from("fornecedores").insert(lote.fornecedores.map(sem)).select("id")) as { id: string }[];
      criados.forEach((c, i) => idsFornecedores.set(lote.fornecedores[i].chave, c.id));
    }
  }

  const processos = lote.processos.map((p) => {
    const { nomes_sistemas, nomes_fornecedores, chave, ...resto } = p;
    void chave;
    return {
      ...resto,
      sistema_ids: nomes_sistemas.map((n) => idsSistemas.get(n)).filter((x): x is string => !!x),
      fornecedor_ids: nomes_fornecedores.map((n) => idsFornecedores.get(n)).filter((x): x is string => !!x),
    };
  });

  if (MODO_DEMO) {
    const base = baseDemo();
    processos.forEach((p, i) => {
      const id = crypto.randomUUID();
      idsProcessos.set(lote.processos[i].chave, id);
      base.processos.push({ ...p, id, atualizado_em: agora } as Processo);
    });
    for (const c of lote.compartilhamentos) {
      const { chave_processo, ...resto } = c;
      base.compartilhamentos.push({ ...resto, id: crypto.randomUUID(), processo_id: chave_processo ? (idsProcessos.get(chave_processo) ?? null) : null });
    }
    return;
  }

  const sb = await criarClienteSupabase();
  if (processos.length) {
    const criados = verificar(await sb.from("processos").insert(processos).select("id")) as { id: string }[];
    criados.forEach((c, i) => idsProcessos.set(lote.processos[i].chave, c.id));
  }
  if (lote.compartilhamentos.length) {
    verificar(
      await sb.from("compartilhamentos").insert(
        lote.compartilhamentos.map(({ chave_processo, ...resto }) => ({
          ...resto,
          processo_id: chave_processo ? (idsProcessos.get(chave_processo) ?? null) : null,
        })),
      ),
    );
  }
}
