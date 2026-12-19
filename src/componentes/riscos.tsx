"use client";
// Formulário de tratamento do risco: resposta e risco residual, com a pontuação calculada na hora.
import { useState } from "react";
import { ESCALA_IMPACTO, ESCALA_PROBABILIDADE, nivel } from "@/lib/risco";
import { RESPOSTAS } from "@/lib/riscos";
import type { RespostaRisco } from "@/lib/tipos";
import { Pontuacao } from "./inventario";

export function CampoTratamento({
  resposta: inicialResposta,
  residualImpacto,
  residualProbabilidade,
  justificativa,
}: {
  resposta: RespostaRisco | null;
  residualImpacto: number | null;
  residualProbabilidade: number | null;
  justificativa: string | null;
}) {
  const [resposta, setResposta] = useState<RespostaRisco | null>(inicialResposta);
  const [ri, setRi] = useState<number | null>(residualImpacto);
  const [rp, setRp] = useState<number | null>(residualProbabilidade);
  const n = nivel(ri, rp);

  return (
    <fieldset className="space-y-4 rounded-md border border-linha bg-papel/60 p-4">
      <legend className="px-1 text-[13px] font-semibold">Tratamento e risco residual</legend>
      <div>
        <span className="legenda">Resposta ao risco</span>
        <div className="grid gap-2 sm:grid-cols-2">
          {RESPOSTAS.map((r) => (
            <label
              key={r.valor}
              className={`flex cursor-pointer gap-2 rounded-campo border px-3 py-2 text-[13px] ${resposta === r.valor ? "border-marca bg-marca-clara" : "border-linha bg-superficie hover:border-linha-forte"}`}
            >
              <input type="radio" name="resposta" value={r.valor} checked={resposta === r.valor} onChange={() => setResposta(r.valor)} className="mt-0.5" />
              <span>
                <span className="font-medium">{r.rotulo}</span>
                <span className="block text-[12px] text-tinta-2">{r.ajuda}</span>
              </span>
            </label>
          ))}
        </div>
      </div>
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]">
        <label className="block">
          <span className="legenda">Impacto residual</span>
          <select name="residual_impacto" value={ri ?? ""} onChange={(e) => setRi(Number(e.target.value) || null)} className="campo">
            <option value="">Não avaliado</option>
            {ESCALA_IMPACTO.map((e) => (
              <option key={e.valor} value={e.valor}>
                {e.valor} · {e.rotulo}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="legenda">Probabilidade residual</span>
          <select name="residual_probabilidade" value={rp ?? ""} onChange={(e) => setRp(Number(e.target.value) || null)} className="campo">
            <option value="">Não avaliada</option>
            {ESCALA_PROBABILIDADE.map((e) => (
              <option key={e.valor} value={e.valor}>
                {e.valor} · {e.rotulo}
              </option>
            ))}
          </select>
        </label>
        <div className="pb-2 text-[13px]">
          <span className="mr-2 text-tinta-3">Residual</span>
          <Pontuacao impacto={ri} probabilidade={rp} />
        </div>
      </div>
      <p className="ajuda -mt-2">
        Risco residual é o que sobra depois das ações. Avalie quando as ações estiverem concluídas
        {resposta === "aceitar" ? "; ao aceitar sem informar o residual, vale o risco inerente" : ""}.
      </p>
      {(n === "medio" || n === "alto") && (
        <p className="rounded-campo border border-alerta/25 bg-alerta-fundo px-3 py-2 text-[13px] text-alerta">
          Risco residual {n === "alto" ? "alto" : "médio"}: só a diretoria pode aceitá-lo. Depois de salvar, registre a decisão.
        </p>
      )}
      <label className="block">
        <span className="legenda">Justificativa</span>
        <textarea name="justificativa" defaultValue={justificativa ?? ""} rows={2} className="campo" placeholder="Por que esta resposta e este residual?" />
      </label>
    </fieldset>
  );
}
