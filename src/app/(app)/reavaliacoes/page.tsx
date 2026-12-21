import { exigirEquipe } from "@/app/(app)/acesso";
import Link from "next/link";
import { Cabecalho, Etiqueta, Indicador, Prazo, Vazio } from "@/componentes/ui";
import { listarClientes } from "@/lib/dados";
import { formatarData } from "@/lib/lgpd";
import { diaDe } from "@/lib/relatorio-mensal";
import {
  SITUACOES_REAVALIACAO,
  TIPOS_REAVALIACAO,
  ordemSituacao,
  type SituacaoReavaliacao,
  type TipoReavaliacao,
} from "@/lib/reavaliacoes";
import { carregarReavaliacoes } from "./dados";

export const metadata = { title: "Reavaliações" };

const JANELAS = [30, 60, 90, 180] as const;

export default async function Reavaliacoes({ searchParams }: PageProps<"/reavaliacoes">) {
  await exigirEquipe();
  const sp = await searchParams;
  const janela = JANELAS.find((j) => String(j) === sp.janela) ?? 60;
  const tipo = typeof sp.tipo === "string" && sp.tipo in TIPOS_REAVALIACAO ? (sp.tipo as TipoReavaliacao) : null;
  const clienteId = typeof sp.cliente === "string" ? sp.cliente : null;
  const verTodas = sp.todas === "1";

  const clientes = await listarClientes();
  const nome = new Map(clientes.map((c) => [c.id, c.nome_fantasia ?? c.razao_social]));
  const todas = await carregarReavaliacoes(clientes, diaDe(new Date()), janela);
  const relevantes = todas.filter((r) => verTodas || r.situacao !== "em_dia");
  const itens = relevantes
    .filter((r) => (!tipo || r.tipo === tipo) && (!clienteId || r.cliente_id === clienteId))
    .sort((a, b) => ordemSituacao[a.situacao] - ordemSituacao[b.situacao] || a.data.localeCompare(b.data));

  const conta = (s: SituacaoReavaliacao) => todas.filter((r) => r.situacao === s).length;
  const link = (mudar: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    const atual: Record<string, string | undefined> = { janela: janela === 60 ? undefined : String(janela), tipo: tipo ?? undefined, cliente: clienteId ?? undefined, todas: verTodas ? "1" : undefined, ...mudar };
    for (const [k, v] of Object.entries(atual)) if (v) q.set(k, v);
    const s = q.toString();
    return `/reavaliacoes${s ? `?${s}` : ""}`;
  };
  const filtro = (ativo: boolean) => (ativo ? "font-medium text-marca" : "text-tinta-2 hover:text-tinta");

  return (
    <>
      <Cabecalho
        titulo="Reavaliações"
        descricao="Verificações periódicas de todos os clientes: operadores, documentos, diagnóstico de maturidade e registro das operações. A LGPD pede monitoramento contínuo e avaliações periódicas do programa (art. 50, § 2º, I, h), sem fixar prazos; os prazos abaixo são as regras do programa."
      />

      <div className="painel mb-6 grid grid-cols-2 gap-y-4 px-5 py-4 md:grid-cols-4">
        <Indicador valor={conta("vencida")} rotulo="vencidas" tom={conta("vencida") ? "perigo" : undefined} />
        <Indicador valor={conta("aguardando")} rotulo="aguardando resposta" />
        <Indicador valor={conta("proxima")} rotulo={`nos próximos ${janela} dias`} tom={conta("proxima") ? "alerta" : undefined} />
        <Indicador valor={conta("em_dia")} rotulo="em dia" />
      </div>

      <div className="mb-4 space-y-2 text-[13px]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-tinta-3">Tipo:</span>
          <Link href={link({ tipo: undefined })} className={filtro(!tipo)}>Todos</Link>
          {(Object.keys(TIPOS_REAVALIACAO) as TipoReavaliacao[]).map((t) => (
            <Link key={t} href={link({ tipo: t })} className={filtro(tipo === t)}>{TIPOS_REAVALIACAO[t].rotulo}</Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-tinta-3">Cliente:</span>
          <Link href={link({ cliente: undefined })} className={filtro(!clienteId)}>Todos</Link>
          {clientes.filter((c) => c.situacao !== "pausado").map((c) => (
            <Link key={c.id} href={link({ cliente: c.id })} className={filtro(clienteId === c.id)}>{nome.get(c.id)}</Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-tinta-3">Mostrar próximas em:</span>
          {JANELAS.map((j) => (
            <Link key={j} href={link({ janela: j === 60 ? undefined : String(j) })} className={filtro(janela === j)}>{j} dias</Link>
          ))}
          <span className="text-tinta-3">·</span>
          <Link href={link({ todas: verTodas ? undefined : "1" })} className={filtro(verTodas)}>
            {verTodas ? "Incluindo as em dia" : "Incluir as em dia"}
          </Link>
        </div>
      </div>

      <div className="painel overflow-x-auto">
        {itens.length === 0 ? (
          <Vazio>Nenhuma reavaliação vencida ou próxima com estes filtros.</Vazio>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th className="w-[100px]">Data</th>
                <th className="w-[150px]">Tipo</th>
                <th>Item</th>
                <th>Cliente</th>
                <th className="w-[170px]">Situação</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((r, i) => (
                <tr key={i}>
                  <td className="whitespace-nowrap text-tinta-2">{formatarData(`${r.data}T12:00:00`)}</td>
                  <td className="text-tinta-2" title={TIPOS_REAVALIACAO[r.tipo].regra}>{TIPOS_REAVALIACAO[r.tipo].rotulo}</td>
                  <td>
                    <Link href={`/c/${r.cliente_id}/${r.href}`} className="font-medium hover:underline">{r.titulo}</Link>
                    <div className="text-[12.5px] text-tinta-3">{r.detalhe}</div>
                  </td>
                  <td className="text-tinta-2">{nome.get(r.cliente_id)}</td>
                  <td>
                    <div className="flex flex-col items-start gap-0.5">
                      <Etiqueta tom={SITUACOES_REAVALIACAO[r.situacao].tom}>{SITUACOES_REAVALIACAO[r.situacao].rotulo}</Etiqueta>
                      {r.situacao !== "aguardando" && <span className="text-[12px]"><Prazo data={`${r.data}T12:00:00`} /></span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <dl className="mt-5 grid gap-x-8 gap-y-1 text-[12.5px] text-tinta-3 sm:grid-cols-2">
        {(Object.keys(TIPOS_REAVALIACAO) as TipoReavaliacao[]).map((t) => (
          <div key={t}><dt className="inline font-medium text-tinta-2">{TIPOS_REAVALIACAO[t].rotulo}:</dt> <dd className="inline">{TIPOS_REAVALIACAO[t].regra}</dd></div>
        ))}
      </dl>
    </>
  );
}
