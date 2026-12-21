"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { aceitarConviteDemo, convitePublico, COOKIE_DEMO } from "@/lib/dados/equipe";
import { criarClienteSupabase } from "@/lib/supabase/servidor";
import { MODO_DEMO } from "@/lib/supabase/config";

/** Aceite público do convite. No Supabase, o gatilho do cadastro liga a pessoa à consultoria
 *  quando o token e o e-mail conferem; aqui só criamos a conta com esses dados. */
export async function aceitarConvite(_m: string | null, f: FormData): Promise<string | null> {
  const token = String(f.get("token") ?? "");
  const nome = String(f.get("nome") ?? "").trim();
  const c = await convitePublico(token);
  if (!c?.valido) return "Este convite já foi usado ou venceu.";
  if (!nome) return "Informe seu nome.";

  if (MODO_DEMO) {
    const m = await aceitarConviteDemo(token, nome);
    if (!m) return "Este convite já foi usado.";
    const jar = await cookies();
    jar.set(COOKIE_DEMO, m.id, { path: "/", sameSite: "lax", httpOnly: true });
    jar.set("demo_papel", m.papel, { path: "/", sameSite: "lax", httpOnly: true });
    redirect(m.papel === "cliente" ? `/c/${m.cliente_id}` : "/");
  }

  const sb = await criarClienteSupabase();
  const { error } = await sb.auth.signUp({
    email: c.email,
    password: String(f.get("senha") ?? ""),
    options: { data: { nome, convite: token } },
  });
  if (error) return error.message;
  return "Acesso criado. Confirme o e-mail que acabamos de enviar e depois entre pela tela de login.";
}
