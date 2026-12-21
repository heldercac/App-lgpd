import { notFound } from "next/navigation";
import { convitePublico } from "@/lib/dados/equipe";
import { PAPEIS } from "@/lib/equipe";
import { MODO_DEMO } from "@/lib/supabase/config";
import { AceitarConvite } from "./formulario";

export const metadata = { title: "Convite", robots: { index: false } };

export default async function Convite({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const c = await convitePublico(token);
  if (!c) notFound();
  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <div className="w-full max-w-[380px]">
        <h1 className="titulo-pagina mb-2">Convite para {c.organizacao}</h1>
        {!c.valido ? (
          <p className="text-[13.5px] text-tinta-2">Este convite já foi usado ou venceu. Peça um novo ao administrador da consultoria.</p>
        ) : (
          <>
            <p className="mb-6 text-[13.5px] text-tinta-2">
              Perfil <strong>{PAPEIS[c.papel].rotulo}</strong>
              {c.cliente ? ` da empresa ${c.cliente}` : ""}. {PAPEIS[c.papel].descricao}
            </p>
            <AceitarConvite token={token} email={c.email} nome={c.nome ?? ""} demo={MODO_DEMO} />
          </>
        )}
      </div>
    </div>
  );
}
