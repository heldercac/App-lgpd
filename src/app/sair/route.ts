import { NextResponse } from "next/server";
import { MODO_DEMO } from "@/lib/supabase/config";
import { criarClienteSupabase } from "@/lib/supabase/servidor";

// Rota comum (não é server action): funciona para qualquer perfil, inclusive os que não gravam.
export async function POST(req: Request) {
  if (!MODO_DEMO) {
    const sb = await criarClienteSupabase();
    await sb.auth.signOut();
  }
  return NextResponse.redirect(new URL("/login", req.url), { status: 303 });
}
