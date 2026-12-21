import { redirect } from "next/navigation";
import { BarraLateral } from "@/componentes/barra-lateral";
import { AvisoDemo } from "@/componentes/ui";
import { listarClientes, usuarioAtual } from "@/lib/dados";
import { listarMembros } from "@/lib/dados/equipe";
import { PAPEIS, podeEditar } from "@/lib/equipe";
import { MODO_DEMO } from "@/lib/supabase/config";

// Dados mudam a todo momento: nunca gerar estas páginas no build.
export const dynamic = "force-dynamic";

export default async function LayoutApp({ children }: LayoutProps<"/">) {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/login");
  const todos = await listarClientes();
  // no Supabase a RLS já filtra; na demonstração o filtro é aqui
  const clientes = usuario.papel === "cliente" ? todos.filter((c) => c.id === usuario.cliente_id) : todos;
  const membros = MODO_DEMO ? (await listarMembros()).filter((m) => m.ativo) : [];
  const leitura = !podeEditar(usuario.papel);

  return (
    <div className="flex min-h-screen" data-somente-leitura={leitura ? "" : undefined}>
      <BarraLateral
        usuario={{ nome: usuario.nome, organizacao: usuario.organizacao, papel: usuario.papel, id: usuario.id }}
        demo={MODO_DEMO ? membros.map((m) => ({ id: m.id, rotulo: `${m.nome} · ${PAPEIS[m.papel].rotulo}` })) : undefined}
        clientes={clientes.map((c) => ({ id: c.id, nome: c.nome_fantasia ?? c.razao_social, slug: c.slug }))}
      />
      <main className="min-w-0 flex-1 px-10 pb-16 pt-8 print:p-0">
        <div className="mx-auto max-w-[1180px]">
          {MODO_DEMO && <AvisoDemo />}
          {leitura && (
            <div className="mb-5 rounded-campo border border-info/30 bg-info-fundo px-4 py-2.5 text-[13px] text-info print:hidden">
              Acesso de {PAPEIS[usuario.papel].rotulo.toLowerCase()}: você consulta registros, documentos e relatórios, mas não altera dados.
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
