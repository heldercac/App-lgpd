import { redirect } from "next/navigation";
import { BarraLateral } from "@/componentes/barra-lateral";
import { AvisoDemo } from "@/componentes/ui";
import { listarClientes, usuarioAtual } from "@/lib/dados";
import { MODO_DEMO } from "@/lib/supabase/config";
import { sair } from "../sessao";

// Dados mudam a todo momento: nunca gerar estas páginas no build.
export const dynamic = "force-dynamic";

export default async function LayoutApp({ children }: LayoutProps<"/">) {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/login");
  const clientes = await listarClientes();

  return (
    <div className="flex min-h-screen">
      <BarraLateral
        usuario={usuario}
        sair={MODO_DEMO ? undefined : sair}
        clientes={clientes.map((c) => ({ id: c.id, nome: c.nome_fantasia ?? c.razao_social, slug: c.slug }))}
      />
      <main className="min-w-0 flex-1 px-10 pb-16 pt-8 print:p-0">
        <div className="mx-auto max-w-[1180px]">
          {MODO_DEMO && <AvisoDemo />}
          {children}
        </div>
      </main>
    </div>
  );
}
