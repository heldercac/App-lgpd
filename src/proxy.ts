import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { MODO_DEMO, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/config";

// Renova a sessão do Supabase a cada requisição e manda para o login quem não está autenticado.
// O portal do titular, os questionários, o banner de cookies e os convites são públicos.
// Perfis que não gravam (somente leitura e cliente) não executam server actions fora das páginas públicas;
// o banco também barra pelas políticas de RLS (migração 0017).

const PUBLICOS = ["/login", "/portal", "/q/", "/cookies/", "/convite/"];
const ehPublico = (caminho: string) => PUBLICOS.some((p) => caminho.startsWith(p));
const SO_LEITURA = new Set(["leitura", "cliente"]);

function bloquear() {
  return new NextResponse("Seu perfil de acesso não permite alterar dados.", { status: 403 });
}

export async function proxy(request: NextRequest) {
  const caminho = request.nextUrl.pathname;
  const acao = request.method === "POST" && request.headers.has("next-action") && !ehPublico(caminho);

  if (caminho.startsWith("/cookies/")) return NextResponse.next();
  if (MODO_DEMO) {
    if (acao && SO_LEITURA.has(request.cookies.get("demo_papel")?.value ?? "")) return bloquear();
    return NextResponse.next();
  }

  let resposta = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista) => {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        resposta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getUser();

  if (!data.user && !ehPublico(caminho)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (acao && data.user) {
    const { data: perfil } = await supabase.from("perfis").select("papel, ativo").eq("id", data.user.id).maybeSingle();
    const p = perfil as { papel: string; ativo: boolean } | null;
    if (!p || !p.ativo || SO_LEITURA.has(p.papel)) return bloquear();
  }
  return resposta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
