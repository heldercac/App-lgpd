import Link from "next/link";
import { ESCALA_IMPACTO, ESCALA_PROBABILIDADE, nivel } from "@/lib/risco";
import type { ItemRisco } from "@/lib/riscos";

const COR = { baixo: "bg-ok-fundo text-ok", medio: "bg-alerta-fundo text-alerta", alto: "bg-perigo-fundo text-perigo" };

/** Matriz 5 × 5 com a quantidade de riscos em cada célula (impacto na vertical, probabilidade na horizontal). */
export function MatrizRiscos({
  itens,
  residual,
  hrefCelula,
  selecionada,
}: {
  itens: ItemRisco[];
  residual: boolean;
  hrefCelula: (i: number, p: number) => string;
  selecionada?: string;
}) {
  const conta = new Map<string, number>();
  for (const it of itens) {
    const i = residual ? it.residualImpacto : it.impacto;
    const p = residual ? it.residualProbabilidade : it.probabilidade;
    if (i && p) conta.set(`${i}-${p}`, (conta.get(`${i}-${p}`) ?? 0) + 1);
  }
  return (
    <div className="grid grid-cols-[auto_repeat(5,minmax(0,1fr))] gap-1 text-[12px]">
      {[...ESCALA_IMPACTO].reverse().map((imp) => (
        <div key={imp.valor} className="contents">
          <div className="flex items-center justify-end pr-2 text-right text-tinta-3">
            <span>
              <span className="font-mono">{imp.valor}</span> {imp.rotulo}
            </span>
          </div>
          {ESCALA_PROBABILIDADE.map((prob) => {
            const n = conta.get(`${imp.valor}-${prob.valor}`) ?? 0;
            const cel = `${imp.valor}-${prob.valor}`;
            const nv = nivel(imp.valor, prob.valor)!;
            return (
              <Link
                key={prob.valor}
                href={hrefCelula(imp.valor, prob.valor)}
                title={`Impacto ${imp.valor} × probabilidade ${prob.valor} = ${imp.valor * prob.valor}`}
                className={`flex h-12 items-center justify-center rounded-[4px] font-mono text-[15px] ${COR[nv]} ${n ? "font-semibold" : "opacity-45"} ${selecionada === cel ? "ring-2 ring-tinta" : "hover:ring-1 hover:ring-tinta/40"}`}
              >
                {n || ""}
              </Link>
            );
          })}
        </div>
      ))}
      <div />
      {ESCALA_PROBABILIDADE.map((p) => (
        <div key={p.valor} className="min-w-0 pt-1 text-center leading-tight text-tinta-3">
          <div className="font-mono">{p.valor}</div>
          <div className="truncate text-[10.5px]" title={p.rotulo}>
            {p.rotulo}
          </div>
        </div>
      ))}
      <div />
      <div className="col-span-5 text-center text-[11.5px] uppercase tracking-[0.06em] text-tinta-3">Probabilidade</div>
    </div>
  );
}
