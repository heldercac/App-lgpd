import Link from "next/link";
import { notFound } from "next/navigation";
import { clienteDoPortal } from "@/lib/dados";
import { FormularioRelato } from "./formulario";

export default async function Relato({ params }: PageProps<"/portal/[slug]/relato">) {
  const { slug } = await params;
  const empresa = await clienteDoPortal(slug);
  if (!empresa) notFound();

  return (
    <div className="min-h-screen bg-papel">
      <header className="border-b border-linha bg-superficie">
        <div className="mx-auto max-w-2xl px-6 py-5">
          <div className="text-[13px] text-tinta-3">Privacidade e proteção de dados</div>
          <div className="text-[18px] font-semibold">{empresa.nome}</div>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-6 py-8">
        <h1 className="titulo-pagina">Relatar um problema com dados pessoais</h1>
        <p className="mb-6 mt-2 text-[14px] leading-relaxed text-tinta-2">
          Viu dados pessoais expostos, enviados para a pessoa errada, um acesso indevido ou alguém descumprindo as regras de privacidade
          da {empresa.nome}? Conte aqui. Colaboradores, fornecedores, clientes e qualquer pessoa podem relatar, inclusive sem se identificar.
        </p>
        <div className="painel p-5">
          <FormularioRelato slug={slug} />
        </div>
        <p className="mt-6 text-[13px] text-tinta-3">
          Quer exercer um direito sobre os seus próprios dados (acesso, correção, eliminação)?{" "}
          <Link href={`/portal/${slug}`} className="link">Faça um pedido ao encarregado</Link>.
        </p>
      </main>
    </div>
  );
}

export async function generateMetadata({ params }: PageProps<"/portal/[slug]/relato">) {
  const { slug } = await params;
  const empresa = await clienteDoPortal(slug);
  return { title: empresa ? `Relatar problema — ${empresa.nome}` : "Relatar problema" };
}
