"use server";

import { redirect } from "next/navigation";
import { MODO_DEMO } from "@/lib/supabase/config";
import { criarClienteSupabase } from "@/lib/supabase/servidor";

export async function entrar(_estado: string | null, form: FormData): Promise<string | null> {
  if (MODO_DEMO) redirect("/");
  const sb = await criarClienteSupabase();
  const { error } = await sb.auth.signInWithPassword({
    email: String(form.get("email") ?? ""),
    password: String(form.get("senha") ?? ""),
  });
  if (error) return "E-mail ou senha incorretos.";
  redirect("/");
}

export async function cadastrar(_estado: string | null, form: FormData): Promise<string | null> {
  if (MODO_DEMO) redirect("/");
  const sb = await criarClienteSupabase();
  const { error } = await sb.auth.signUp({
    email: String(form.get("email") ?? ""),
    password: String(form.get("senha") ?? ""),
    options: {
      data: {
        nome: String(form.get("nome") ?? ""),
        organizacao: String(form.get("organizacao") ?? ""),
      },
    },
  });
  if (error) return error.message;
  return "Conta criada. Se a confirmação por e-mail estiver ativa no Supabase, confirme o e-mail e depois entre.";
}

export async function sair() {
  if (!MODO_DEMO) {
    const sb = await criarClienteSupabase();
    await sb.auth.signOut();
  }
  redirect("/login");
}
