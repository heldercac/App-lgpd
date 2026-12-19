import { Fragment } from "react";
import { lerTexto, type Trecho } from "@/lib/documentos/texto";

function Trechos({ trechos }: { trechos: Trecho[] }) {
  return (
    <>
      {trechos.map((t, i) =>
        t.pendente ? (
          <mark key={i} className="rounded-sm bg-alerta-fundo px-0.5 text-alerta print:bg-transparent print:text-inherit">
            [{t.texto}]
          </mark>
        ) : t.negrito ? (
          <strong key={i}>{t.texto}</strong>
        ) : (
          <Fragment key={i}>{t.texto}</Fragment>
        ),
      )}
    </>
  );
}

/** Mostra o texto do documento formatado, para a tela e para impressão. */
export function TextoDocumento({ conteudo }: { conteudo: string }) {
  return (
    <div className="text-[14px] leading-relaxed">
      {lerTexto(conteudo).map((b, i) => {
        switch (b.tipo) {
          case "h1":
            return (
              <h1 key={i} className="mb-6 text-center text-[16px] font-semibold uppercase tracking-[0.03em]">
                <Trechos trechos={b.trechos} />
              </h1>
            );
          case "h2":
            return (
              <h2 key={i} className="mb-2 mt-6 break-after-avoid font-semibold">
                <Trechos trechos={b.trechos} />
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} className="mb-1.5 mt-4 break-after-avoid font-medium">
                <Trechos trechos={b.trechos} />
              </h3>
            );
          case "li":
            return (
              <div key={i} className="mb-1 grid grid-cols-[18px_1fr] pl-4">
                <span className="text-tinta-3">•</span>
                <span>
                  <Trechos trechos={b.trechos} />
                </span>
              </div>
            );
          case "assinaturas":
            return (
              <div key={i} className="mt-14 grid gap-10 break-inside-avoid text-center text-[13px]" style={{ gridTemplateColumns: `repeat(${b.nomes.length}, minmax(0, 1fr))` }}>
                {b.nomes.map((n) => (
                  <div key={n} className="border-t border-tinta pt-2">
                    {n}
                  </div>
                ))}
              </div>
            );
          default:
            return (
              <p key={i} className="mb-3">
                <Trechos trechos={b.trechos} />
              </p>
            );
        }
      })}
    </div>
  );
}
