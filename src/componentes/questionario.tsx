"use client";

import { useActionState, useMemo, useState } from "react";
import type { ModeloQuestionario, Respostas, ValorResposta } from "@/lib/questionarios/modelos";
import { ROTULO_RESPOSTA } from "@/lib/questionarios/modelos";

export type EstadoQuestionario = { erro?: string; aviso?: string; enviado?: boolean } | null;

const OPCOES: ValorResposta[] = ["sim", "parcial", "nao", "na"];

const COR_ATIVA: Record<ValorResposta, string> = {
  sim: "border-ok bg-ok-fundo text-ok",
  parcial: "border-alerta bg-alerta-fundo text-alerta",
  nao: "border-perigo bg-perigo-fundo text-perigo",
  na: "border-tinta-3 bg-lateral text-tinta-2",
};

export function Questionario({
  modelo,
  respostasIniciais,
  acao,
  campos,
  textoEnviar = "Concluir e ver resultado",
}: {
  modelo: ModeloQuestionario;
  respostasIniciais: Respostas;
  acao: (estado: EstadoQuestionario, form: FormData) => Promise<EstadoQuestionario>;
  /** Campos ocultos extras (id, token, cliente) */
  campos: Record<string, string>;
  textoEnviar?: string;
}) {
  const [respostas, setRespostas] = useState<Respostas>(respostasIniciais);
  const [abertas, setAbertas] = useState<Record<string, boolean>>({});
  const [estado, enviar, enviando] = useActionState(acao, null);

  const total = useMemo(() => modelo.areas.reduce((n, a) => n + a.perguntas.length, 0), [modelo]);
  const respondidas = Object.keys(respostas).filter((k) => respostas[k]?.valor).length;

  function marcar(id: string, valor: ValorResposta) {
    setRespostas((r) => ({ ...r, [id]: { ...r[id], valor } }));
  }
  function anotar(id: string, obs: string) {
    setRespostas((r) => ({ ...r, [id]: { ...r[id], obs } }));
  }

  if (estado?.enviado) {
    return (
      <div className="rounded-md border border-ok/25 bg-ok-fundo p-5">
        <p className="font-medium text-ok">Respostas enviadas. Obrigado!</p>
        <p className="mt-1 text-[14px] text-tinta-2">A consultoria vai analisar e retornar com o relatório e o plano de ação.</p>
      </div>
    );
  }

  return (
    <form action={enviar}>
      {Object.entries(campos).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <input type="hidden" name="respostas" value={JSON.stringify(respostas)} />

      <div className="grid gap-8 lg:grid-cols-[200px_1fr]">
        <nav className="hidden lg:block">
          <div className="sticky top-6 space-y-0.5 text-[13px]">
            {modelo.areas.map((a) => {
              const feitas = a.perguntas.filter((p) => respostas[p.id]?.valor).length;
              const completa = feitas === a.perguntas.length;
              return (
                <a key={a.id} href={`#${a.id}`} className="flex items-center justify-between rounded px-2 py-1 text-tinta-2 hover:bg-lateral hover:text-tinta">
                  <span>{a.nome}</span>
                  <span className={completa ? "text-ok" : "text-tinta-3"}>
                    {feitas}/{a.perguntas.length}
                  </span>
                </a>
              );
            })}
          </div>
        </nav>

        <div className="space-y-8">
          {modelo.areas.map((area, ia) => (
            <section key={area.id} id={area.id} className="scroll-mt-6">
              <h2 className="mb-2 text-[15px] font-semibold">
                <span className="mr-2 text-tinta-3">{ia + 1}.</span>
                {area.nome}
              </h2>
              <div className="painel divide-y divide-linha">
                {area.perguntas.map((p) => {
                  const atual = respostas[p.id]?.valor;
                  const mostrarObs = abertas[p.id] || !!respostas[p.id]?.obs;
                  return (
                    <div key={p.id} className="px-4 py-3">
                      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                        <div className="min-w-[260px] flex-1">
                          <p className="text-[14px]">{p.texto}</p>
                          <p className="mt-0.5 text-[12px] text-tinta-3">
                            {p.fundamento}
                            {p.ajuda && <> · {p.ajuda}</>}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1" role="radiogroup" aria-label={p.texto}>
                          {OPCOES.map((v) => (
                            <button
                              key={v}
                              type="button"
                              role="radio"
                              aria-checked={atual === v}
                              onClick={() => marcar(p.id, v)}
                              className={`h-7 rounded-campo border px-2.5 text-[12.5px] transition-colors ${
                                atual === v ? COR_ATIVA[v] + " font-medium" : "border-linha-forte bg-superficie text-tinta-2 hover:border-tinta-3"
                              }`}
                            >
                              {ROTULO_RESPOSTA[v]}
                            </button>
                          ))}
                        </div>
                      </div>
                      {mostrarObs ? (
                        <textarea
                          value={respostas[p.id]?.obs ?? ""}
                          onChange={(e) => anotar(p.id, e.target.value)}
                          maxLength={1000}
                          rows={2}
                          placeholder="Observação ou evidência"
                          className="campo mt-2 text-[13px]"
                        />
                      ) : (
                        <button type="button" onClick={() => setAbertas((s) => ({ ...s, [p.id]: true }))} className="mt-1 text-[12px] text-tinta-3 hover:text-tinta">
                          + observação
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center gap-3 border-t border-linha bg-papel/95 px-1 py-3 backdrop-blur">
            <span className="text-[13px] text-tinta-2">
              {respondidas} de {total} respondidas
            </span>
            <div className="h-1.5 w-32 overflow-hidden rounded-full bg-lateral">
              <div className="h-full bg-marca" style={{ width: `${(respondidas / total) * 100}%` }} />
            </div>
            <div className="ml-auto flex items-center gap-2">
              {estado?.erro && <span className="text-[13px] text-perigo">{estado.erro}</span>}
              {estado?.aviso && <span className="text-[13px] text-ok">{estado.aviso}</span>}
              <button name="enviar" value="0" className="botao-secundario" disabled={enviando}>
                Salvar e continuar depois
              </button>
              <button name="enviar" value="1" className="botao" disabled={enviando || respondidas < total} title={respondidas < total ? "Responda todas as perguntas para concluir" : undefined}>
                {enviando ? "Salvando…" : textoEnviar}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
