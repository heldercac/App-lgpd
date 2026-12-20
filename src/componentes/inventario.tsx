"use client";
// Peças do registro das operações de tratamento (art. 37) usadas pelos formulários e listas.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ESCALA_IMPACTO, ESCALA_PROBABILIDADE, nivel, pontuacao } from "@/lib/risco";
import type { AnaliseRisco } from "@/lib/tipos";

const ABAS = [
  { trecho: "", rotulo: "Operações de tratamento" },
  { trecho: "/compartilhamentos", rotulo: "Uso compartilhado" },
  { trecho: "/sistemas", rotulo: "Sistemas" },
  { trecho: "/fornecedores", rotulo: "Operadores e controladores" },
  { trecho: "/importar", rotulo: "Importar planilha" },
];

export function AbasInventario({ clienteId, contagens }: { clienteId: string; contagens: Partial<Record<string, number>> }) {
  const caminho = usePathname();
  const base = `/c/${clienteId}/inventario`;
  return (
    <nav className="-mt-2 mb-5 flex gap-5 overflow-x-auto border-b border-linha text-[13.5px] print:hidden">
      {ABAS.map((a) => {
        const ativo = caminho === base + a.trecho;
        const n = contagens[a.rotulo];
        return (
          <Link
            key={a.rotulo}
            href={base + a.trecho}
            className={`-mb-px whitespace-nowrap border-b-2 pb-2 ${ativo ? "border-marca font-medium text-tinta" : "border-transparent text-tinta-2 hover:text-tinta"}`}
          >
            {a.rotulo}
            {n !== undefined && <span className="ml-1.5 font-mono text-[12px] text-tinta-3">{n}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

const COR_NIVEL = { baixo: "bg-ok-fundo text-ok", medio: "bg-alerta-fundo text-alerta", alto: "bg-perigo-fundo text-perigo" };
const ROTULO_NIVEL = { baixo: "Baixo", medio: "Médio", alto: "Alto" };

/** Mostra a pontuação 5 × 5 (ex.: "12 · Médio"). */
export function Pontuacao({ impacto, probabilidade }: { impacto?: number | null; probabilidade?: number | null }) {
  const pontos = pontuacao(impacto, probabilidade);
  const n = nivel(impacto, probabilidade);
  if (pontos === null || !n) return <span className="text-tinta-3">—</span>;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-[3px] px-1.5 py-px text-[12px] font-medium ${COR_NIVEL[n]}`}>
      <span className="font-mono">{pontos}</span> {ROTULO_NIVEL[n]}
    </span>
  );
}

/** Bloco de análise de risco: impacto × probabilidade com a pontuação calculada na hora, mais a resposta ao risco. */
export function CampoRisco({ valor, titulo = "Análise de risco" }: { valor?: Partial<AnaliseRisco> | null; titulo?: string }) {
  const [impacto, setImpacto] = useState<number | null>(valor?.impacto ?? null);
  const [probabilidade, setProbabilidade] = useState<number | null>(valor?.probabilidade ?? null);
  const ajudaImpacto = ESCALA_IMPACTO.find((e) => e.valor === impacto)?.ajuda;

  return (
    <fieldset className="space-y-4 rounded-md border border-linha bg-papel/60 p-4">
      <legend className="px-1 text-[13px] font-semibold">{titulo}</legend>
      <label className="block">
        <span className="legenda">Riscos relacionados</span>
        <textarea name="risco_descricao" defaultValue={valor?.risco_descricao ?? ""} rows={2} className="campo" placeholder="O que pode dar errado com estes dados?" />
      </label>
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]">
        <label className="block">
          <span className="legenda">Impacto</span>
          <select name="impacto" value={impacto ?? ""} onChange={(e) => setImpacto(Number(e.target.value) || null)} className="campo">
            <option value="">Não avaliado</option>
            {ESCALA_IMPACTO.map((e) => (
              <option key={e.valor} value={e.valor}>
                {e.valor} · {e.rotulo}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="legenda">Probabilidade</span>
          <select name="probabilidade" value={probabilidade ?? ""} onChange={(e) => setProbabilidade(Number(e.target.value) || null)} className="campo">
            <option value="">Não avaliada</option>
            {ESCALA_PROBABILIDADE.map((e) => (
              <option key={e.valor} value={e.valor}>
                {e.valor} · {e.rotulo}
              </option>
            ))}
          </select>
        </label>
        <div className="pb-2 text-[13px]">
          <span className="mr-2 text-tinta-3">Pontuação</span>
          <Pontuacao impacto={impacto} probabilidade={probabilidade} />
        </div>
      </div>
      {ajudaImpacto && <p className="ajuda -mt-2">Impacto {impacto}: {ajudaImpacto.toLowerCase()}.</p>}
      <label className="block">
        <span className="legenda">Ação de resposta ou controle</span>
        <textarea name="acao_controle" defaultValue={valor?.acao_controle ?? ""} rows={2} className="campo" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="legenda">Prazo</span>
          <input type="date" name="acao_prazo" defaultValue={valor?.acao_prazo ?? ""} className="campo" />
        </label>
        <label className="block">
          <span className="legenda">Responsável pela ação</span>
          <input name="acao_responsavel" defaultValue={valor?.acao_responsavel ?? ""} className="campo" />
        </label>
      </div>
      <p className="ajuda">Escala 5 × 5: até 6 pontos é baixo, de 7 a 14 é médio, 15 ou mais é alto.</p>
    </fieldset>
  );
}

/** Botão de exclusão com confirmação. */
export function BotaoExcluir({ acao, id, clienteId, oque }: { acao: (f: FormData) => Promise<void>; id: string; clienteId: string; oque: string }) {
  return (
    <form
      action={acao}
      onSubmit={(e) => {
        if (!confirm(`Excluir ${oque}? Esta ação não pode ser desfeita.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="cliente_id" value={clienteId} />
      <button className="botao-secundario text-perigo">Excluir</button>
    </form>
  );
}

/** Opções em pílulas (checkbox), com campo livre para outras. */
export function Marcadores({ nome, opcoes, marcados, outros = true }: { nome: string; opcoes: { valor: string; rotulo: string }[] | string[]; marcados: string[]; outros?: boolean }) {
  const lista = opcoes.map((o) => (typeof o === "string" ? { valor: o, rotulo: o } : o));
  const extras = marcados.filter((m) => !lista.some((o) => o.valor === m));
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {lista.map((o) => (
          <label
            key={o.valor}
            className="cursor-pointer rounded-campo border border-linha-forte bg-superficie px-2 py-1 text-[13px] text-tinta-2 has-[:checked]:border-marca has-[:checked]:bg-marca-clara has-[:checked]:text-marca"
          >
            <input type="checkbox" name={nome} value={o.valor} defaultChecked={marcados.includes(o.valor)} className="sr-only" />
            {o.rotulo}
          </label>
        ))}
      </div>
      {outros && <input name={`${nome}_outros`} defaultValue={extras.join(", ")} placeholder="Outros, separados por vírgula" className="campo mt-2" />}
    </div>
  );
}
