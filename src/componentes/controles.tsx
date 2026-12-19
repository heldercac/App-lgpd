"use client";
// Avaliação das medidas de segurança de um sistema (art. 46), controle a controle.
import { useActionState, useMemo, useState } from "react";
import { CONTROLES, ROTULO_SITUACAO, TEMAS, padraoParaSistema, resumirControles, type Controles, type SituacaoControle } from "@/lib/controles";

type Estado = { erro?: string; aviso?: string } | null;
type Filtro = "todos" | "a_classificar" | "nao" | "sem_avaliacao";

const OPCOES: SituacaoControle[] = ["atende", "parcial", "nao", "na"];
const COR: Record<SituacaoControle, string> = {
  atende: "border-ok bg-ok-fundo text-ok",
  parcial: "border-alerta bg-alerta-fundo text-alerta",
  nao: "border-perigo bg-perigo-fundo text-perigo",
  na: "border-linha-forte bg-lateral text-tinta-2",
};

export function AvaliacaoControles({
  iniciais,
  acao,
  campos,
}: {
  iniciais: Controles;
  acao: (e: Estado, f: FormData) => Promise<Estado>;
  campos: Record<string, string>;
}) {
  const [controles, setControles] = useState<Controles>(iniciais);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [todos, setTodos] = useState(() => Object.keys(iniciais).some((c) => !padraoParaSistema(c)));
  const [estado, enviar, salvando] = useActionState(acao, null);
  const resumo = useMemo(() => resumirControles(controles), [controles]);

  const marcar = (codigo: string, situacao: SituacaoControle) =>
    setControles((c) => ({ ...c, [codigo]: { ...c[codigo], situacao: c[codigo]?.situacao === situacao ? null : situacao } }));
  const descrever = (codigo: string, descricao: string) =>
    setControles((c) => ({ ...c, [codigo]: { situacao: c[codigo]?.situacao ?? null, descricao } }));

  const visivel = (codigo: string) => {
    const v = controles[codigo];
    if (!todos && !padraoParaSistema(codigo) && !v) return false;
    if (filtro === "a_classificar") return !!v?.descricao && !v.situacao;
    if (filtro === "nao") return v?.situacao === "nao" || v?.situacao === "parcial";
    if (filtro === "sem_avaliacao") return !v?.situacao && !v?.descricao;
    return true;
  };

  return (
    <form action={enviar}>
      {Object.entries(campos).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <input type="hidden" name="controles" value={JSON.stringify(controles)} />

      <div className="sticky top-0 z-10 -mx-1 mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-linha bg-papel/95 px-1 py-3 text-[13px] backdrop-blur">
        <span>
          <span className="text-[20px] font-semibold">{resumo.indice ?? "—"}{resumo.indice !== null && "%"}</span>{" "}
          <span className="text-tinta-3">de atendimento</span>
        </span>
        <span className="text-ok">{resumo.atende} atende</span>
        <span className="text-alerta">{resumo.parcial} em parte</span>
        <span className="text-perigo">{resumo.nao} não atende</span>
        <span className="text-tinta-3">{resumo.na} não se aplica</span>
        {resumo.aClassificar > 0 && <span className="font-medium text-alerta">{resumo.aClassificar} a classificar</span>}
        <span className="ml-auto flex items-center gap-2">
          <select value={filtro} onChange={(e) => setFiltro(e.target.value as Filtro)} className="campo h-8 w-auto py-0 text-[13px]">
            <option value="todos">Todos os controles</option>
            <option value="a_classificar">Só a classificar</option>
            <option value="nao">Só não atende e em parte</option>
            <option value="sem_avaliacao">Só sem avaliação</option>
          </select>
          <button className="botao" disabled={salvando}>
            {salvando ? "Salvando…" : "Salvar"}
          </button>
        </span>
        {(estado?.aviso || estado?.erro) && (
          <span className={`w-full text-[12.5px] ${estado.erro ? "text-perigo" : "text-ok"}`}>{estado.erro ?? estado.aviso}</span>
        )}
      </div>

      {TEMAS.map((tema) => {
        const itens = CONTROLES.filter((c) => c.codigo.startsWith(tema.id + ".") && visivel(c.codigo));
        if (!itens.length) return null;
        return (
          <section key={tema.id} className="mb-6">
            <h2 className="mb-2 text-[13px] font-semibold uppercase tracking-[0.04em] text-tinta-3">
              Controles {tema.nome.toLowerCase()} <span className="font-normal">· {itens.length}</span>
            </h2>
            <div className="painel divide-y divide-linha">
              {itens.map((c) => {
                const v = controles[c.codigo];
                return (
                  <div key={c.codigo} className="grid gap-2 px-4 py-3 md:grid-cols-[minmax(0,1fr)_auto]">
                    <div className="min-w-0">
                      <div className="text-[13.5px]">
                        <span className="mr-2 font-mono text-[12px] text-tinta-3">{c.codigo}</span>
                        {c.titulo}
                        {v?.descricao && !v.situacao && <span className="ml-2 text-[12px] text-alerta">a classificar</span>}
                      </div>
                      <div className="text-[12px] text-tinta-3">LGPD: {c.lgpd}</div>
                    </div>
                    <div className="flex gap-1" role="radiogroup" aria-label={c.titulo}>
                      {OPCOES.map((o) => (
                        <button
                          key={o}
                          type="button"
                          role="radio"
                          aria-checked={v?.situacao === o}
                          onClick={() => marcar(c.codigo, o)}
                          className={`h-7 rounded-campo border px-2 text-[12px] ${v?.situacao === o ? COR[o] + " font-medium" : "border-linha-forte bg-superficie text-tinta-2 hover:border-tinta-3"}`}
                        >
                          {ROTULO_SITUACAO[o]}
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={v?.descricao ?? ""}
                      onChange={(e) => descrever(c.codigo, e.target.value)}
                      rows={v?.descricao && v.descricao.length > 90 ? 3 : 1}
                      placeholder="Como o controle é aplicado (evidência)"
                      className="campo col-span-full min-h-0 resize-y py-1.5 text-[13px]"
                    />
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {!todos && (
        <button type="button" onClick={() => setTodos(true)} className="text-[13px] text-tinta-3 hover:text-tinta">
          Mostrar também os 16 controles da organização e do desenvolvimento (mesa limpa, mídias, código-fonte, testes…)
        </button>
      )}
    </form>
  );
}
