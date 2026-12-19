import Link from "next/link";
import { notFound } from "next/navigation";
import { clienteDoPortal } from "@/lib/dados";
import { FormularioPortal } from "./formulario";

export default async function Portal({ params }: PageProps<"/portal/[slug]">) {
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
        <h1 className="titulo-pagina">Pedido sobre seus dados pessoais</h1>
        <p className="mb-6 mt-2 text-[14px] leading-relaxed text-tinta-2">
          A Lei Geral de Proteção de Dados (Lei nº 13.709/2018) garante que você pode saber quais dados seus a {empresa.nome} trata,
          pedir correção, cópia, eliminação e outros direitos. Preencha o formulário e você receberá um número de protocolo.
        </p>
        <div className="painel p-5">
          <FormularioPortal slug={slug} />
        </div>
        <p className="mt-6 text-[13px] text-tinta-3">
          Viu algum problema com dados pessoais na {empresa.nome}?{" "}
          <Link href={`/portal/${slug}/relato`} className="link">Relate aqui</Link>.
        </p>
        {empresa.encarregado_email && (
          <p className="mt-6 text-[13px] text-tinta-3">
            Encarregado pelo tratamento de dados: {empresa.encarregado_nome ?? "—"} ·{" "}
            <a href={`mailto:${empresa.encarregado_email}`} className="link">{empresa.encarregado_email}</a>
          </p>
        )}
      </main>
    </div>
  );
}

export async function generateMetadata({ params }: PageProps<"/portal/[slug]">) {
  const { slug } = await params;
  const empresa = await clienteDoPortal(slug);
  return { title: empresa ? `Privacidade — ${empresa.nome}` : "Portal do titular" };
}
