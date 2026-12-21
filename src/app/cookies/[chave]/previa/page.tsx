import { notFound } from "next/navigation";
import Script from "next/script";
import { sitePorChave } from "@/lib/dados/cookies";

export const metadata = { title: "Prévia do banner de cookies" };

/** Página neutra que mostra o banner como o visitante vê. Na prévia nada é gravado. */
export default async function PreviaBanner({ params }: PageProps<"/cookies/[chave]/previa">) {
  const { chave } = await params;
  const site = await sitePorChave(chave);
  if (!site) notFound();
  return (
    <div className="min-h-screen bg-white p-8 text-[14px] text-tinta-3">
      <div className="mx-auto max-w-3xl space-y-3">
        <div className="h-6 w-48 rounded bg-papel" />
        <div className="h-3 w-full rounded bg-papel" />
        <div className="h-3 w-5/6 rounded bg-papel" />
        <div className="h-3 w-2/3 rounded bg-papel" />
        <p className="pt-4">Prévia de {site.dominio}. As escolhas feitas aqui não são registradas.</p>
      </div>
      <Script src={`/cookies/${chave}/banner.js?previa=1`} strategy="afterInteractive" />
    </div>
  );
}
