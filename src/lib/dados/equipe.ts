import "server-only";
// Equipe da consultoria, convites, usuário atual e histórico de alterações.
// No modo demonstração, o usuário atual vem do cookie "demo_usuario" (troca na barra lateral),
// para testar cada perfil de acesso.
import { cookies } from "next/headers";
import { MODO_DEMO } from "../supabase/config";
import { criarClienteSupabase } from "../supabase/servidor";
import { DIAS_CONVITE } from "../equipe";
import type { Convite, Membro, OperacaoHistorico, Papel, RegistroHistorico } from "../tipos";
import { baseDemo } from "./demo";

function verificar<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
}

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  organizacao: string;
  papel: Papel;
  cliente_id: string | null;
}

export const COOKIE_DEMO = "demo_usuario";

export async function usuarioAtual(): Promise<Usuario | null> {
  if (MODO_DEMO) {
    const b = baseDemo();
    const id = (await cookies()).get(COOKIE_DEMO)?.value;
    const m = b.membros.find((x) => x.id === id && x.ativo) ?? b.membros[0];
    return { id: m.id, nome: m.nome, email: m.email, organizacao: "FirstDefense", papel: m.papel, cliente_id: m.cliente_id };
  }
  const sb = await criarClienteSupabase();
  const { data } = await sb.auth.getUser();
  if (!data.user) return null;
  const { data: perfil } = await sb.from("perfis").select("nome, papel, cliente_id, ativo, organizacoes(nome)").eq("id", data.user.id).maybeSingle();
  const p = perfil as { nome: string; papel: Papel; cliente_id: string | null; ativo: boolean; organizacoes: { nome: string } | null } | null;
  if (!p || !p.ativo) return null;
  return { id: data.user.id, nome: p.nome ?? data.user.email ?? "", email: data.user.email ?? "", organizacao: p.organizacoes?.nome ?? "", papel: p.papel, cliente_id: p.cliente_id };
}

export async function listarMembros(): Promise<Membro[]> {
  if (MODO_DEMO) return [...baseDemo().membros];
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("perfis").select("id, nome, email, papel, cliente_id, ativo, criado_em").order("nome"));
}

export async function atualizarMembro(id: string, campos: Partial<Pick<Membro, "papel" | "cliente_id" | "ativo">>) {
  if (MODO_DEMO) {
    const m = baseDemo().membros.find((x) => x.id === id);
    if (m) Object.assign(m, campos);
    return;
  }
  const sb = await criarClienteSupabase();
  verificar(await sb.from("perfis").update(campos).eq("id", id));
}

export async function listarConvites(): Promise<Convite[]> {
  if (MODO_DEMO) return [...baseDemo().convites].sort((a, b) => b.criado_em.localeCompare(a.criado_em));
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("convites").select("id, email, nome, papel, cliente_id, token, criado_em, expira_em, aceito_em").order("criado_em", { ascending: false }));
}

function gerarToken() {
  const b = new Uint8Array(24);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}

export async function criarConvite(dados: Pick<Convite, "email" | "nome" | "papel" | "cliente_id">, autorId: string): Promise<Convite> {
  const agora = new Date();
  const convite: Convite = {
    id: crypto.randomUUID(),
    ...dados,
    token: gerarToken(),
    criado_em: agora.toISOString(),
    expira_em: new Date(agora.getTime() + DIAS_CONVITE * 86_400_000).toISOString(),
    aceito_em: null,
  };
  if (MODO_DEMO) {
    baseDemo().convites.push(convite);
    return convite;
  }
  const sb = await criarClienteSupabase();
  const org = verificar(await sb.rpc("minha_organizacao")) as string;
  const { id: _id, ...linha } = convite;
  void _id;
  return verificar(await sb.from("convites").insert({ ...linha, organizacao_id: org, criado_por: autorId }).select("*").single()) as Convite;
}

export async function cancelarConvite(id: string) {
  if (MODO_DEMO) {
    const b = baseDemo();
    b.convites = b.convites.filter((c) => c.id !== id);
    return;
  }
  const sb = await criarClienteSupabase();
  verificar(await sb.from("convites").delete().eq("id", id));
}

export interface ConvitePublico {
  email: string;
  nome: string | null;
  papel: Papel;
  organizacao: string;
  cliente: string | null;
  valido: boolean;
}

export async function convitePublico(token: string): Promise<ConvitePublico | null> {
  if (!/^[a-f0-9]{48}$/.test(token)) return null;
  if (MODO_DEMO) {
    const b = baseDemo();
    const v = b.convites.find((c) => c.token === token);
    if (!v) return null;
    const c = v.cliente_id ? b.clientes.find((x) => x.id === v.cliente_id) : null;
    return { email: v.email, nome: v.nome, papel: v.papel, organizacao: "FirstDefense", cliente: c ? (c.nome_fantasia ?? c.razao_social) : null, valido: !v.aceito_em && v.expira_em > new Date().toISOString() };
  }
  const sb = await criarClienteSupabase();
  const linhas = verificar(await sb.rpc("convite_publico", { p_token: token })) as ConvitePublico[] | null;
  return linhas?.[0] ?? null;
}

/** Só no modo demonstração: o convite vira membro na hora (no Supabase, o gatilho do cadastro faz isso). */
export async function aceitarConviteDemo(token: string, nome: string): Promise<Membro | null> {
  const b = baseDemo();
  const v = b.convites.find((c) => c.token === token && !c.aceito_em);
  if (!v) return null;
  v.aceito_em = new Date().toISOString();
  const m: Membro = { id: `u-${crypto.randomUUID().slice(0, 8)}`, nome: nome || v.nome || v.email, email: v.email, papel: v.papel, cliente_id: v.cliente_id, ativo: true, criado_em: v.aceito_em };
  b.membros.push(m);
  return m;
}

// ------------------------------------------------------------------ histórico

export async function listarHistorico(clienteId: string, limite = 300): Promise<RegistroHistorico[]> {
  if (MODO_DEMO)
    return baseDemo()
      .historico.filter((h) => h.cliente_id === clienteId)
      .sort((a, b) => b.em.localeCompare(a.em))
      .slice(0, limite);
  const sb = await criarClienteSupabase();
  return verificar(
    await sb
      .from("historico_alteracoes")
      .select("id, cliente_id, tabela, registro_id, descricao, operacao, campos, usuario_nome, em")
      .eq("cliente_id", clienteId)
      .order("em", { ascending: false })
      .limit(limite),
  );
}

/** Modo demonstração: registra a alteração em memória (no Supabase, um gatilho faz isso no banco). */
export async function historicoDemo(tabela: string, antesObj: object | null, depoisObj: object | null) {
  if (!MODO_DEMO) return;
  const antes = antesObj as Record<string, unknown> | null;
  const depois = depoisObj as Record<string, unknown> | null;
  const linha = (depois ?? antes)!;
  const clienteId = tabela === "clientes" ? String(linha.id) : (linha.cliente_id as string | undefined);
  if (!clienteId) return;
  let campos: string[] = [];
  const operacao: OperacaoHistorico = !antes ? "inclusao" : !depois ? "exclusao" : "alteracao";
  if (antes && depois) {
    campos = Object.keys(depois).filter((k) => k !== "atualizado_em" && JSON.stringify(depois[k]) !== JSON.stringify(antes[k]));
    if (!campos.length) return;
  }
  let usuario = "Canal público (portal, questionário ou banner)";
  try {
    const u = await usuarioAtual();
    if (u) usuario = u.nome;
  } catch {
    // fora de uma requisição (semente da demonstração)
  }
  const pick = (k: string) => (typeof linha[k] === "string" ? (linha[k] as string) : null);
  baseDemo().historico.push({
    id: crypto.randomUUID(),
    cliente_id: clienteId,
    tabela,
    registro_id: String(linha.id),
    descricao: (pick("titulo") ?? pick("nome") ?? pick("destinatario") ?? pick("protocolo") ?? pick("razao_social") ?? pick("dominio"))?.slice(0, 200) ?? null,
    operacao,
    campos,
    usuario_nome: usuario,
    em: new Date().toISOString(),
  });
}
