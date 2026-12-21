import { NextResponse } from "next/server";
import { baseDemo } from "@/lib/dados/demo";
import { COOKIE_DEMO } from "@/lib/dados/equipe";
import { MODO_DEMO } from "@/lib/supabase/config";

/** Só no modo demonstração: troca o usuário atual para testar cada perfil de acesso. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  if (!MODO_DEMO) return new Response("Não disponível", { status: 404 });
  const m = baseDemo().membros.find((x) => x.id === url.searchParams.get("id") && x.ativo);
  const destino = m?.papel === "cliente" ? `/c/${m.cliente_id}` : "/";
  const r = NextResponse.redirect(new URL(destino, req.url), { status: 303 });
  if (m) {
    r.cookies.set(COOKIE_DEMO, m.id, { path: "/", sameSite: "lax", httpOnly: true });
    r.cookies.set("demo_papel", m.papel, { path: "/", sameSite: "lax", httpOnly: true });
  }
  return r;
}
