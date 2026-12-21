import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { MODO_DEMO, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/config";

// Renova a sessão do Supabase a cada requisição e manda para o login
// quem não está autenticado. O portal do titular e o banner de cookies são públicos.
export async function proxy(request: NextRequest) {
  if (MODO_DEMO || request.nextUrl.pathname.startsWith("/cookies/")) return NextResponse.next();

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
  const caminho = request.nextUrl.pathname;
  const publico = caminho.startsWith("/login") || caminho.startsWith("/portal") || caminho.startsWith("/q/") || caminho.startsWith("/cookies/");

  if (!data.user && !publico) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return resposta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
