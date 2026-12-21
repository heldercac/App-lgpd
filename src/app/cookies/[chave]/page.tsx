import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { TextoDocumento } from "@/componentes/documento";
import { textoPolitica } from "@/lib/cookies";
import { sitePorChave } from "@/lib/dados/cookies";
import { origemDe } from "../origem";

export const metadata = { title: "Política de cookies" };

/** Política de cookies pública, gerada a partir do cadastro (o banner aponta para cá se o site não tiver a sua). */
export default async function PoliticaCookies({ params }: PageProps<"/cookies/[chave]">) {
  const { chave } = await params;
  const site = await sitePorChave(chave);
  if (!site) notFound();
  const portal = `${origemDe(await headers())}/portal/${site.cliente.slug}`;
  return (
    <div className="min-h-screen bg-papel">
      <main className="mx-auto max-w-3xl px-6 py-10">
        <article className="painel px-10 py-10">
          <TextoDocumento conteudo={textoPolitica(site, site.cliente, portal)} />
        </article>
      </main>
    </div>
  );
}
