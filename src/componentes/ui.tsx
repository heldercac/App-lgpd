import Link from "next/link";
import type { ReactNode } from "react";
import { descreverPrazo, diasAte } from "@/lib/lgpd";

type Tom = "neutro" | "marca" | "perigo" | "alerta" | "ok" | "info";

const TONS: Record<Tom, string> = {
  neutro: "bg-lateral text-tinta-2",
  marca: "bg-marca-clara text-marca",
  perigo: "bg-perigo-fundo text-perigo",
  alerta: "bg-alerta-fundo text-alerta",
  ok: "bg-ok-fundo text-ok",
  info: "bg-info-fundo text-info",
};

export function Etiqueta({ tom = "neutro", children }: { tom?: Tom; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-[3px] px-1.5 py-px text-[12px] font-medium ${TONS[tom]}`}>
      {children}
    </span>
  );
}

export const tomRisco = (r: string): Tom => (r === "alto" || r === "alta" ? "perigo" : r === "medio" || r === "media" ? "alerta" : "ok");

export function Prazo({ data, encerrado = false }: { data: string | null; encerrado?: boolean }) {
  if (!data) return <span className="text-tinta-3">—</span>;
  if (encerrado) return <span className="text-tinta-3">encerrado</span>;
  const dias = diasAte(data);
  const cor = dias < 0 ? "text-perigo font-medium" : dias <= 3 ? "text-alerta font-medium" : "text-tinta-2";
  return <span className={`whitespace-nowrap ${cor}`}>{descreverPrazo(dias)}</span>;
}

export function Cabecalho({
  titulo,
  descricao,
  acoes,
  voltar,
}: {
  titulo: string;
  descricao?: ReactNode;
  acoes?: ReactNode;
  voltar?: { href: string; rotulo: string };
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-linha pb-4">
      <div className="min-w-0">
        {voltar && (
          <Link href={voltar.href} className="mb-1 inline-block text-[13px] text-tinta-3 hover:text-tinta">
            ← {voltar.rotulo}
          </Link>
        )}
        <h1 className="titulo-pagina">{titulo}</h1>
        {descricao && <p className="mt-1 max-w-2xl text-[13.5px] text-tinta-2">{descricao}</p>}
      </div>
      {acoes && <div className="flex items-center gap-2">{acoes}</div>}
    </header>
  );
}

/** Número em destaque, sem caixa: lido como um índice de relatório. */
export function Indicador({ valor, rotulo, tom, href }: { valor: number | string; rotulo: string; tom?: "perigo" | "alerta"; href?: string }) {
  const cor = tom === "perigo" ? "text-perigo" : tom === "alerta" ? "text-alerta" : "text-tinta";
  const conteudo = (
    <>
      <div className={`text-[28px] font-semibold leading-none tracking-[-0.02em] ${cor}`}>{valor}</div>
      <div className="mt-1.5 text-[12.5px] text-tinta-2">{rotulo}</div>
    </>
  );
  return href ? (
    <Link href={href} className="block border-l border-linha px-5 py-1 first:border-l-0 first:pl-0 hover:[&>div:last-child]:text-tinta">
      {conteudo}
    </Link>
  ) : (
    <div className="border-l border-linha px-5 py-1 first:border-l-0 first:pl-0">{conteudo}</div>
  );
}

export function Vazio({ children }: { children: ReactNode }) {
  return <div className="px-4 py-10 text-center text-[13.5px] text-tinta-3">{children}</div>;
}

export function Secao({ titulo, acao, children }: { titulo: string; acao?: ReactNode; children: ReactNode }) {
  return (
    <section className="mb-8">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="text-[15px] font-semibold">{titulo}</h2>
        {acao}
      </div>
      {children}
    </section>
  );
}

export function Campo({
  rotulo,
  ajuda,
  children,
  className = "",
}: {
  rotulo: string;
  ajuda?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="legenda">{rotulo}</span>
      {children}
      {ajuda && <span className="ajuda">{ajuda}</span>}
    </label>
  );
}

export function AvisoDemo() {
  return (
    <div className="mb-5 rounded-md border border-alerta/25 print:hidden bg-alerta-fundo px-3 py-2 text-[13px] text-alerta">
      Modo demonstração: os dados são fictícios e ficam só na memória do servidor. Configure o Supabase no arquivo{" "}
      <code className="font-mono text-[12px]">.env.local</code> para gravar de verdade.
    </div>
  );
}
