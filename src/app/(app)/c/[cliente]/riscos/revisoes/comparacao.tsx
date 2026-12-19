import { Etiqueta, tomRisco } from "@/componentes/ui";
import { ROTULO_ORIGEM } from "@/lib/riscos";
import type { Mudanca } from "@/lib/revisao-riscos";
import type { RiscoRetratado } from "@/lib/tipos";

const ROTULO_NIVEL = { baixo: "Baixo", medio: "Médio", alto: "Alto" } as const;

function Valor({ r }: { r: RiscoRetratado }) {
  const pontos = r.residualPontos ?? r.pontos;
  const nivel = r.residualNivel ?? r.nivel;
  return (
    <span className="whitespace-nowrap">
      {nivel ? <Etiqueta tom={tomRisco(nivel)}>{pontos} {ROTULO_NIVEL[nivel]}</Etiqueta> : "—"}
      {r.residualPontos !== null && <span className="ml-1 text-[11.5px] text-tinta-3">residual</span>}
    </span>
  );
}

function Grupo({ titulo, itens, mostrarAntes }: { titulo: string; itens: Mudanca[]; mostrarAntes?: boolean }) {
  if (!itens.length) return null;
  return (
    <div className="mb-4 break-inside-avoid">
      <h3 className="mb-1 text-[13px] font-semibold">
        {titulo} <span className="font-mono font-normal text-tinta-3">{itens.length}</span>
      </h3>
      <ul className="divide-y divide-linha rounded-md border border-linha text-[13px]">
        {itens.map(({ risco, antes }) => (
          <li key={risco.chave} className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5">
            <span>
              {risco.titulo} <span className="text-tinta-3">· {ROTULO_ORIGEM[risco.origem]}</span>
            </span>
            <span className="flex items-center gap-1.5">
              {mostrarAntes && antes && (
                <>
                  <Valor r={antes} /> <span className="text-tinta-3">→</span>
                </>
              )}
              <Valor r={risco} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Comparacao({
  c,
  rotuloDepois,
}: {
  c: { novos: Mudanca[]; pioraram: Mudanca[]; melhoraram: Mudanca[]; removidos: RiscoRetratado[]; iguais: number };
  rotuloDepois: string;
}) {
  const nada = !c.novos.length && !c.pioraram.length && !c.melhoraram.length && !c.removidos.length;
  if (nada) return <p className="text-[13px] text-tinta-2">Nenhuma mudança de nível desde a revisão anterior ({c.iguais} riscos iguais).</p>;
  return (
    <div>
      <Grupo titulo="Pioraram" itens={c.pioraram} mostrarAntes />
      <Grupo titulo="Novos" itens={c.novos} />
      <Grupo titulo="Melhoraram" itens={c.melhoraram} mostrarAntes />
      <Grupo titulo={`Não constam ${rotuloDepois}`} itens={c.removidos.map((r) => ({ risco: r, antes: null }))} />
      {c.iguais > 0 && <p className="text-[12.5px] text-tinta-3">{c.iguais} {c.iguais === 1 ? "risco sem mudança" : "riscos sem mudança"} de nível.</p>}
    </div>
  );
}
