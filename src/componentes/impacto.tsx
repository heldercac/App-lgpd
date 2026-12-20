"use client";
// Editor dos riscos do relatório de impacto: uma ficha por risco, com avaliação inerente e residual.
// A lista vai para o servidor num campo oculto em JSON.
import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Pontuacao } from "./inventario";
import { ESCALA_IMPACTO, ESCALA_PROBABILIDADE } from "@/lib/risco";
import { CATALOGO_RISCOS, riscoDoCatalogo } from "@/lib/impacto";
import type { RiscoImpacto } from "@/lib/tipos";

function Nota({ rotulo, valor, escala, mudar }: { rotulo: string; valor: number | null; escala: { valor: number; rotulo: string }[]; mudar: (v: number | null) => void }) {
  return (
    <label className="block">
      <span className="legenda">{rotulo}</span>
      <select value={valor ?? ""} onChange={(e) => mudar(Number(e.target.value) || null)} className="campo">
        <option value="">—</option>
        {escala.map((e) => (
          <option key={e.valor} value={e.valor}>
            {e.valor} · {e.rotulo}
          </option>
        ))}
      </select>
    </label>
  );
}

export function EditorRiscosImpacto({ inicial }: { inicial: RiscoImpacto[] }) {
  const [riscos, setRiscos] = useState<RiscoImpacto[]>(inicial);
  const [escolha, setEscolha] = useState("");
  const usados = new Set(riscos.map((r) => r.origem));
  const mudar = (i: number, campos: Partial<RiscoImpacto>) => setRiscos((rs) => rs.map((r, j) => (j === i ? { ...r, ...campos } : r)));
  const mover = (i: number, d: number) =>
    setRiscos((rs) => {
      const n = [...rs];
      const [x] = n.splice(i, 1);
      n.splice(i + d, 0, x);
      return n;
    });

  return (
    <div className="space-y-3">
      <input type="hidden" name="riscos" value={JSON.stringify(riscos)} />
      {riscos.length === 0 && <p className="rounded-md border border-dashed border-linha-forte px-4 py-6 text-center text-[13px] text-tinta-3">Nenhum risco identificado ainda.</p>}
      {riscos.map((r, i) => (
        <fieldset key={r.id} className="rounded-md border border-linha bg-superficie p-4" data-risco>
          <div className="mb-3 flex items-start gap-3">
            <span className="mt-2 font-mono text-[12px] text-tinta-3">R{i + 1}</span>
            <label className="block flex-1">
              <span className="sr-only">Risco</span>
              <input value={r.descricao} onChange={(e) => mudar(i, { descricao: e.target.value })} className="campo font-medium" placeholder="Descreva o risco ao titular" />
            </label>
            <div className="flex gap-1 pt-1">
              <button type="button" className="botao-secundario px-2" disabled={i === 0} onClick={() => mover(i, -1)} aria-label="Subir">
                <ArrowUp size={14} />
              </button>
              <button type="button" className="botao-secundario px-2" disabled={i === riscos.length - 1} onClick={() => mover(i, 1)} aria-label="Descer">
                <ArrowDown size={14} />
              </button>
              <button type="button" className="botao-secundario px-2 text-perigo" onClick={() => setRiscos((rs) => rs.filter((_, j) => j !== i))} aria-label="Remover risco">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          <label className="mb-3 block">
            <span className="legenda">Como pode ocorrer neste tratamento</span>
            <input value={r.causa ?? ""} onChange={(e) => mudar(i, { causa: e.target.value || null })} className="campo" />
          </label>
          <div className="mb-3 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <Nota rotulo="Impacto" valor={r.impacto} escala={ESCALA_IMPACTO} mudar={(v) => mudar(i, { impacto: v })} />
            <Nota rotulo="Probabilidade" valor={r.probabilidade} escala={ESCALA_PROBABILIDADE} mudar={(v) => mudar(i, { probabilidade: v })} />
            <div className="pb-2 text-[13px]">
              <span className="mr-2 text-tinta-3">Inerente</span>
              <Pontuacao impacto={r.impacto} probabilidade={r.probabilidade} />
            </div>
          </div>
          <div className="mb-3 grid gap-3 sm:grid-cols-[1fr_180px]">
            <label className="block">
              <span className="legenda">Medidas e salvaguardas</span>
              <textarea value={r.medidas ?? ""} onChange={(e) => mudar(i, { medidas: e.target.value || null })} rows={2} className="campo" />
            </label>
            <label className="block">
              <span className="legenda">Situação das medidas</span>
              <select value={r.medidas_situacao ?? "planejadas"} onChange={(e) => mudar(i, { medidas_situacao: e.target.value as "adotadas" | "planejadas" })} className="campo">
                <option value="planejadas">Planejadas</option>
                <option value="adotadas">Já adotadas</option>
              </select>
            </label>
          </div>
          {r.medidas_situacao !== "adotadas" && (
            <div className="mb-3 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="legenda">Responsável</span>
                <input value={r.responsavel ?? ""} onChange={(e) => mudar(i, { responsavel: e.target.value || null })} className="campo" />
              </label>
              <label className="block">
                <span className="legenda">Prazo</span>
                <input type="date" value={r.prazo ?? ""} onChange={(e) => mudar(i, { prazo: e.target.value || null })} className="campo" />
              </label>
            </div>
          )}
          <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <Nota rotulo="Impacto após as medidas" valor={r.impacto_residual} escala={ESCALA_IMPACTO} mudar={(v) => mudar(i, { impacto_residual: v })} />
            <Nota rotulo="Probabilidade após as medidas" valor={r.probabilidade_residual} escala={ESCALA_PROBABILIDADE} mudar={(v) => mudar(i, { probabilidade_residual: v })} />
            <div className="pb-2 text-[13px]">
              <span className="mr-2 text-tinta-3">Residual</span>
              <Pontuacao impacto={r.impacto_residual} probabilidade={r.probabilidade_residual} />
            </div>
          </div>
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-2">
        <select value={escolha} onChange={(e) => setEscolha(e.target.value)} className="campo max-w-md" aria-label="Risco do catálogo">
          <option value="">Escolher do catálogo de riscos…</option>
          {CATALOGO_RISCOS.map((c) => (
            <option key={c.id} value={c.id} disabled={usados.has(c.id)}>
              {c.descricao}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="botao-secundario"
          disabled={!escolha}
          onClick={() => {
            setRiscos((rs) => [...rs, riscoDoCatalogo(escolha)]);
            setEscolha("");
          }}
        >
          <Plus size={14} /> Incluir
        </button>
        <button type="button" className="botao-secundario" onClick={() => setRiscos((rs) => [...rs, riscoDoCatalogo("livre")])}>
          <Plus size={14} /> Risco livre
        </button>
      </div>
      <p className="ajuda">Escala 5 × 5: até 6 pontos é baixo, de 7 a 14 é médio, 15 ou mais é alto. O risco residual é o que sobra depois das medidas.</p>
    </div>
  );
}
