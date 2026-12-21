import "server-only";
// Ponto único de acesso aos dados. As telas só chamam estas funções:
// com Supabase configurado, lê e grava no banco; sem ele, usa a base de demonstração.
import { MODO_DEMO } from "../supabase/config";
import { criarClienteSupabase } from "../supabase/servidor";
import type {
  Acao,
  Avaliacao,
  NovaAvaliacao,
  Cliente,
  Incidente,
  NovaAcao,
  NovaSolicitacao,
  NovoCliente,
  NovoIncidente,
  NovoProcesso,
  Processo,
  SituacaoAcao,
  SituacaoSolicitacao,
  Solicitacao,
} from "../tipos";
import { baseDemo } from "./demo";
import { historicoDemo } from "./equipe";
export { usuarioAtual, type Usuario } from "./equipe";

const novoId = () => crypto.randomUUID();

function verificar<T>(resultado: { data: T | null; error: { message: string } | null }): T {
  if (resultado.error) throw new Error(resultado.error.message);
  return resultado.data as T;
}

const porData = <T,>(campo: keyof T, desc = true) => (a: T, b: T) => {
  const x = String(a[campo] ?? "");
  const y = String(b[campo] ?? "");
  return desc ? y.localeCompare(x) : x.localeCompare(y);
};

// ---------------------------------------------------------------- clientes

export async function listarClientes(): Promise<Cliente[]> {
  if (MODO_DEMO) return [...baseDemo().clientes].sort((a, b) => a.razao_social.localeCompare(b.razao_social));
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("clientes").select("*").order("razao_social"));
}

export async function obterCliente(id: string): Promise<Cliente | null> {
  if (MODO_DEMO) return baseDemo().clientes.find((c) => c.id === id) ?? null;
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("clientes").select("*").eq("id", id).maybeSingle());
}

export async function criarCliente(dados: NovoCliente): Promise<Cliente> {
  if (MODO_DEMO) {
    const base = baseDemo();
    if (base.clientes.some((c) => c.slug === dados.slug)) dados.slug = `${dados.slug}-${base.clientes.length + 1}`;
    const cliente: Cliente = { ...dados, id: novoId(), criado_em: new Date().toISOString() };
    base.clientes.push(cliente);
    return cliente;
  }
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("clientes").insert(dados).select().single());
}

// --------------------------------------------------------------- processos

export async function listarProcessos(clienteId: string): Promise<Processo[]> {
  if (MODO_DEMO) return baseDemo().processos.filter((p) => p.cliente_id === clienteId).sort((a, b) => a.area.localeCompare(b.area) || a.nome.localeCompare(b.nome));
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("processos").select("*").eq("cliente_id", clienteId).order("area").order("nome"));
}

export async function obterProcesso(id: string): Promise<Processo | null> {
  if (MODO_DEMO) return baseDemo().processos.find((p) => p.id === id) ?? null;
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("processos").select("*").eq("id", id).maybeSingle());
}

export async function salvarProcesso(dados: NovoProcesso, id?: string): Promise<void> {
  const atualizado_em = new Date().toISOString();
  if (MODO_DEMO) {
    const base = baseDemo();
    if (id) {
      const i = base.processos.findIndex((p) => p.id === id);
      if (i >= 0) {
        const antes = { ...base.processos[i] };
        base.processos[i] = { ...base.processos[i], ...dados, atualizado_em };
        await historicoDemo("processos", antes, base.processos[i]);
      }
    } else {
      const novo = { ...dados, id: novoId(), atualizado_em };
      base.processos.push(novo);
      await historicoDemo("processos", null, novo);
    }
    return;
  }
  const sb = await criarClienteSupabase();
  if (id) verificar(await sb.from("processos").update({ ...dados, atualizado_em }).eq("id", id));
  else verificar(await sb.from("processos").insert(dados));
}

/** Altera só os campos informados de uma operação de tratamento. */
export async function atualizarProcesso(id: string, campos: Partial<Omit<Processo, "id" | "cliente_id">>): Promise<void> {
  const atualizado_em = new Date().toISOString();
  if (MODO_DEMO) {
    const p = baseDemo().processos.find((x) => x.id === id);
    if (p) {
      const antes = { ...p };
      Object.assign(p, campos, { atualizado_em });
      await historicoDemo("processos", antes, p);
    }
    return;
  }
  const sb = await criarClienteSupabase();
  verificar(await sb.from("processos").update({ ...campos, atualizado_em }).eq("id", id));
}

// ------------------------------------------------------------ solicitações

export async function listarSolicitacoes(clienteId?: string): Promise<Solicitacao[]> {
  if (MODO_DEMO) {
    return baseDemo()
      .solicitacoes.filter((s) => !clienteId || s.cliente_id === clienteId)
      .sort(porData<Solicitacao>("recebida_em"));
  }
  const sb = await criarClienteSupabase();
  let q = sb.from("solicitacoes").select("*").order("recebida_em", { ascending: false });
  if (clienteId) q = q.eq("cliente_id", clienteId);
  return verificar(await q);
}

export async function obterSolicitacao(id: string): Promise<Solicitacao | null> {
  if (MODO_DEMO) return baseDemo().solicitacoes.find((s) => s.id === id) ?? null;
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("solicitacoes").select("*").eq("id", id).maybeSingle());
}

export async function criarSolicitacao(dados: NovaSolicitacao): Promise<string> {
  if (MODO_DEMO) {
    const base = baseDemo();
    const agora = new Date();
    const protocolo = `${agora.getFullYear()}-${String(base.protocolo++).padStart(5, "0")}`;
    base.solicitacoes.push({
      ...dados,
      id: novoId(),
      protocolo,
      situacao: "recebida",
      recebida_em: agora.toISOString(),
      prazo_em: new Date(agora.getTime() + 15 * 86_400_000).toISOString(),
      respondida_em: null,
      resposta: null,
    });
    await historicoDemo("solicitacoes", null, base.solicitacoes[base.solicitacoes.length - 1]);
    return protocolo;
  }
  const sb = await criarClienteSupabase();
  const criada = verificar(await sb.from("solicitacoes").insert(dados).select("protocolo").single());
  return (criada as unknown as { protocolo: string }).protocolo;
}

export async function atualizarSolicitacao(id: string, situacao: SituacaoSolicitacao, resposta: string | null) {
  const encerrada = situacao === "respondida" || situacao === "indeferida";
  const alteracao = {
    situacao,
    resposta,
    respondida_em: encerrada ? new Date().toISOString() : null,
  };
  if (MODO_DEMO) {
    const s = baseDemo().solicitacoes.find((x) => x.id === id);
    if (s) {
      const antes = { ...s };
      Object.assign(s, alteracao);
      await historicoDemo("solicitacoes", antes, s);
    }
    return;
  }
  const sb = await criarClienteSupabase();
  verificar(await sb.from("solicitacoes").update(alteracao).eq("id", id));
}

// -------------------------------------------------- portal público do titular

export async function clienteDoPortal(slug: string) {
  if (MODO_DEMO) {
    const c = baseDemo().clientes.find((x) => x.slug === slug && x.situacao !== "pausado");
    return c ? { nome: c.nome_fantasia ?? c.razao_social, encarregado_nome: c.encarregado_nome, encarregado_email: c.encarregado_email } : null;
  }
  const sb = await criarClienteSupabase();
  const linhas = verificar(await sb.rpc("portal_cliente", { p_slug: slug })) as
    | { nome: string; encarregado_nome: string | null; encarregado_email: string | null }[]
    | null;
  return linhas?.[0] ?? null;
}

export async function registrarPeloPortal(slug: string, nome: string, email: string, tipo: string, descricao: string) {
  if (MODO_DEMO) {
    const c = baseDemo().clientes.find((x) => x.slug === slug);
    if (!c) throw new Error("Portal não encontrado");
    return criarSolicitacao({ cliente_id: c.id, titular_nome: nome, titular_email: email, tipo, descricao, canal: "portal" });
  }
  const sb = await criarClienteSupabase();
  return verificar(
    await sb.rpc("registrar_solicitacao", { p_slug: slug, p_nome: nome, p_email: email, p_tipo: tipo, p_descricao: descricao }),
  ) as string;
}

// -------------------------------------------------------------- incidentes

export async function listarIncidentes(clienteId?: string): Promise<Incidente[]> {
  if (MODO_DEMO) {
    return baseDemo()
      .incidentes.filter((i) => !clienteId || i.cliente_id === clienteId)
      .sort(porData<Incidente>("detectado_em"));
  }
  const sb = await criarClienteSupabase();
  let q = sb.from("incidentes").select("*").order("detectado_em", { ascending: false });
  if (clienteId) q = q.eq("cliente_id", clienteId);
  return verificar(await q);
}

export async function obterIncidente(id: string): Promise<Incidente | null> {
  if (MODO_DEMO) return baseDemo().incidentes.find((i) => i.id === id) ?? null;
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("incidentes").select("*").eq("id", id).maybeSingle());
}

export async function criarIncidente(dados: NovoIncidente): Promise<string> {
  if (MODO_DEMO) {
    const id = novoId();
    const novo = { fases: {}, acao_ids: [], ...dados, id, situacao: "aberto" as const, comunicado_anpd: false, comunicado_titulares: false };
    baseDemo().incidentes.push(novo);
    await historicoDemo("incidentes", null, novo);
    return id;
  }
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("incidentes").insert(dados).select("id").single<{ id: string }>()).id;
}

export async function atualizarIncidente(id: string, campos: Partial<Omit<Incidente, "id" | "cliente_id">>) {
  if (MODO_DEMO) {
    const i = baseDemo().incidentes.find((x) => x.id === id);
    if (i) {
      const antes = { ...i };
      Object.assign(i, campos);
      await historicoDemo("incidentes", antes, i);
    }
    return;
  }
  const sb = await criarClienteSupabase();
  verificar(await sb.from("incidentes").update(campos).eq("id", id));
}

/** Relato público pelo portal: entra sem tipo, para a triagem do encarregado. */
export async function relatarPeloPortal(slug: string, nome: string, contato: string, titulo: string, descricao: string) {
  if (MODO_DEMO) {
    const c = baseDemo().clientes.find((x) => x.slug === slug);
    if (!c) throw new Error("Portal não encontrado");
    await criarIncidente({
      cliente_id: c.id, titulo, descricao, detectado_em: new Date().toISOString(), gravidade: "media",
      titulares_afetados: null, dados_afetados: null, tipo: null, relatado_por: nome || null, relatado_contato: contato || null,
    });
    return;
  }
  const sb = await criarClienteSupabase();
  verificar(await sb.rpc("relatar_ocorrencia", { p_slug: slug, p_nome: nome, p_contato: contato, p_titulo: titulo, p_descricao: descricao }));
}

// ------------------------------------------------------------------- ações

export async function listarAcoes(clienteId?: string): Promise<Acao[]> {
  if (MODO_DEMO) {
    return baseDemo()
      .acoes.filter((a) => !clienteId || a.cliente_id === clienteId)
      .sort(porData<Acao>("prazo", false));
  }
  const sb = await criarClienteSupabase();
  let q = sb.from("acoes").select("*").order("prazo", { ascending: true, nullsFirst: false });
  if (clienteId) q = q.eq("cliente_id", clienteId);
  return verificar(await q);
}

export async function criarAcao(dados: NovaAcao): Promise<string> {
  if (MODO_DEMO) {
    const id = novoId();
    const nova = { ...dados, id, situacao: "a_fazer" as const, criado_em: new Date().toISOString() };
    baseDemo().acoes.push(nova);
    await historicoDemo("acoes", null, nova);
    return id;
  }
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("acoes").insert(dados).select("id").single<{ id: string }>()).id;
}

export async function atualizarAcao(id: string, situacao: SituacaoAcao) {
  if (MODO_DEMO) {
    const a = baseDemo().acoes.find((x) => x.id === id);
    if (a) {
      const antes = { ...a };
      Object.assign(a, { situacao, concluida_em: situacao === "concluida" ? (a.concluida_em ?? new Date().toISOString()) : null });
      await historicoDemo("acoes", antes, a);
    }
    return;
  }
  const sb = await criarClienteSupabase();
  if (situacao === "concluida") {
    // mantém a data da primeira conclusão
    verificar(await sb.from("acoes").update({ situacao }).eq("id", id).not("concluida_em", "is", null));
    verificar(await sb.from("acoes").update({ situacao, concluida_em: new Date().toISOString() }).eq("id", id).is("concluida_em", null));
  } else verificar(await sb.from("acoes").update({ situacao, concluida_em: null }).eq("id", id));
}

// -------------------------------------------------------------- avaliações

type RespostasAvaliacao = Avaliacao["respostas"];

export async function listarAvaliacoes(clienteId: string): Promise<Avaliacao[]> {
  if (MODO_DEMO) return baseDemo().avaliacoes.filter((a) => a.cliente_id === clienteId).sort(porData<Avaliacao>("criado_em"));
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("avaliacoes").select("*").eq("cliente_id", clienteId).order("criado_em", { ascending: false }));
}

export async function obterAvaliacao(id: string): Promise<Avaliacao | null> {
  if (MODO_DEMO) return baseDemo().avaliacoes.find((a) => a.id === id) ?? null;
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("avaliacoes").select("*").eq("id", id).maybeSingle());
}

export async function criarAvaliacao(dados: NovaAvaliacao): Promise<Avaliacao> {
  if (MODO_DEMO) {
    const avaliacao: Avaliacao = {
      ...dados,
      id: novoId(),
      token: crypto.randomUUID().replace(/-/g, ""),
      situacao: "aberta",
      respostas: {},
      nota: null,
      plano_gerado: false,
      criado_em: new Date().toISOString(),
      respondida_em: null,
    };
    baseDemo().avaliacoes.push(avaliacao);
    return avaliacao;
  }
  const sb = await criarClienteSupabase();
  return verificar(await sb.from("avaliacoes").insert(dados).select().single());
}

/** Gravação feita pelo consultor, dentro do sistema. */
export async function salvarRespostas(id: string, respostas: RespostasAvaliacao, nota: number | null, enviar: boolean) {
  const alteracao: Partial<Avaliacao> = { respostas, nota };
  if (enviar) Object.assign(alteracao, { situacao: "respondida", respondida_em: new Date().toISOString() });
  if (MODO_DEMO) {
    const a = baseDemo().avaliacoes.find((x) => x.id === id);
    if (a) Object.assign(a, alteracao);
    return;
  }
  const sb = await criarClienteSupabase();
  verificar(await sb.from("avaliacoes").update(alteracao).eq("id", id));
}

export async function reabrirAvaliacao(id: string) {
  if (MODO_DEMO) {
    const a = baseDemo().avaliacoes.find((x) => x.id === id);
    if (a) Object.assign(a, { situacao: "aberta", respondida_em: null });
    return;
  }
  const sb = await criarClienteSupabase();
  verificar(await sb.from("avaliacoes").update({ situacao: "aberta", respondida_em: null }).eq("id", id));
}

/** Leitura pelo link público (sem login). */
export async function avaliacaoPorToken(token: string) {
  if (MODO_DEMO) {
    const base = baseDemo();
    const a = base.avaliacoes.find((x) => x.token === token);
    if (!a) return null;
    const c = base.clientes.find((x) => x.id === a.cliente_id);
    return { modelo: a.modelo, titulo: a.titulo, cliente: c?.nome_fantasia ?? c?.razao_social ?? "", situacao: a.situacao, respostas: a.respostas, respondente_nome: a.respondente_nome };
  }
  const sb = await criarClienteSupabase();
  const linhas = verificar(await sb.rpc("questionario_por_token", { p_token: token })) as
    | { modelo: string; titulo: string; cliente: string; situacao: Avaliacao["situacao"]; respostas: RespostasAvaliacao; respondente_nome: string | null }[]
    | null;
  return linhas?.[0] ?? null;
}

export async function responderPorToken(token: string, respostas: RespostasAvaliacao, nota: number | null, enviar: boolean) {
  if (MODO_DEMO) {
    const a = baseDemo().avaliacoes.find((x) => x.token === token && x.situacao === "aberta");
    if (!a) throw new Error("Questionário não encontrado ou já enviado");
    return salvarRespostas(a.id, respostas, nota, enviar);
  }
  const sb = await criarClienteSupabase();
  verificar(await sb.rpc("responder_questionario", { p_token: token, p_respostas: respostas, p_nota: nota, p_enviar: enviar }));
}

/** Cria as ações do plano a partir das lacunas e marca a avaliação. */
export async function gerarPlanoDaAvaliacao(avaliacaoId: string, acoes: NovaAcao[]) {
  if (MODO_DEMO) {
    const base = baseDemo();
    for (const a of acoes) base.acoes.push({ ...a, id: novoId(), situacao: "a_fazer", criado_em: new Date().toISOString() });
    const av = base.avaliacoes.find((x) => x.id === avaliacaoId);
    if (av) av.plano_gerado = true;
    return;
  }
  const sb = await criarClienteSupabase();
  if (acoes.length) verificar(await sb.from("acoes").insert(acoes));
  verificar(await sb.from("avaliacoes").update({ plano_gerado: true }).eq("id", avaliacaoId));
}

// ------------------------------------------------------------------ sessão

