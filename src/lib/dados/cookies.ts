import "server-only";
// Registros de consentimento de cookies e as duas funções públicas usadas pelo banner no site do cliente
// (ler a configuração pela chave e gravar a escolha). Sem login: no Supabase passam por funções
// security definer (migração 0016), como o portal do titular.
import { MODO_DEMO } from "../supabase/config";
import { criarClienteSupabase } from "../supabase/servidor";
import type { Cliente, ConsentimentoCookies, SiteCookies } from "../tipos";
import { baseDemo } from "./demo";

function verificar<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
}

/** Consentimentos do cliente registrados a partir de uma data (AAAA-MM-DD), do mais novo para o mais antigo. */
export async function listarConsentimentos(clienteId: string, desde: string, siteId?: string): Promise<ConsentimentoCookies[]> {
  if (MODO_DEMO)
    return baseDemo()
      .consentimentos_cookies.filter((r) => r.cliente_id === clienteId && r.registrado_em >= desde && (!siteId || r.site_id === siteId))
      .sort((a, b) => b.registrado_em.localeCompare(a.registrado_em));
  const sb = await criarClienteSupabase();
  let q = sb.from("consentimentos_cookies").select("*").eq("cliente_id", clienteId).gte("registrado_em", desde).order("registrado_em", { ascending: false }).limit(20000);
  if (siteId) q = q.eq("site_id", siteId);
  return verificar(await q);
}

/** Data do registro mais recente de cada site do cliente. */
export async function ultimosRegistros(clienteId: string): Promise<Map<string, string>> {
  const m = new Map<string, string>();
  if (MODO_DEMO) {
    for (const r of baseDemo().consentimentos_cookies)
      if (r.cliente_id === clienteId && (!m.has(r.site_id) || r.registrado_em > m.get(r.site_id)!)) m.set(r.site_id, r.registrado_em);
    return m;
  }
  const sb = await criarClienteSupabase();
  const linhas = verificar(await sb.from("ultimo_consentimento_cookies").select("site_id, ultimo").eq("cliente_id", clienteId)) as { site_id: string; ultimo: string }[];
  for (const l of linhas) m.set(l.site_id, l.ultimo);
  return m;
}

export type SitePublico = SiteCookies & { cliente: Pick<Cliente, "razao_social" | "nome_fantasia" | "encarregado_nome" | "encarregado_email" | "slug"> };

/** Configuração do banner pela chave pública (site ativo de cliente não pausado). */
export async function sitePorChave(chave: string): Promise<SitePublico | null> {
  if (!/^[a-z0-9]{8,40}$/.test(chave)) return null;
  if (MODO_DEMO) {
    const b = baseDemo();
    const s = b.sites_cookies.find((x) => x.chave === chave && x.ativo);
    const c = s && b.clientes.find((x) => x.id === s.cliente_id && x.situacao !== "pausado");
    return s && c ? { ...s, cliente: c } : null;
  }
  const sb = await criarClienteSupabase();
  return (verificar(await sb.rpc("site_cookies_publico", { p_chave: chave })) as SitePublico | null) ?? null;
}

export async function registrarConsentimento(chave: string, r: Pick<ConsentimentoCookies, "identificador" | "versao" | "escolhas" | "acao" | "pagina" | "navegador">) {
  if (MODO_DEMO) {
    const b = baseDemo();
    const s = b.sites_cookies.find((x) => x.chave === chave && x.ativo);
    if (!s) throw new Error("Site não encontrado");
    b.consentimentos_cookies.push({ ...r, id: crypto.randomUUID(), cliente_id: s.cliente_id, site_id: s.id, registrado_em: new Date().toISOString() });
    return;
  }
  const sb = await criarClienteSupabase();
  verificar(
    await sb.rpc("registrar_consentimento_cookies", {
      p_chave: chave,
      p_identificador: r.identificador,
      p_versao: r.versao,
      p_escolhas: r.escolhas,
      p_acao: r.acao,
      p_pagina: r.pagina,
      p_navegador: r.navegador,
    }),
  );
}
