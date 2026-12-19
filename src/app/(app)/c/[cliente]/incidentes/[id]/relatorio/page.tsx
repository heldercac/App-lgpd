import { Imprimir } from "@/componentes/botoes-cliente";
import { Cabecalho } from "@/componentes/ui";
import { listarAcoes } from "@/lib/dados";
import { ROTULOS, formatarData } from "@/lib/lgpd";
import { FASES, ROTULO_TIPO, avaliarRelevancia, respostaLegivel } from "@/lib/ocorrencias";
import { carregarOcorrencia } from "../../dados";

export const metadata = { title: "Relatório da ocorrência" };

export default async function Relatorio({ params }: PageProps<"/c/[cliente]/incidentes/[id]/relatorio">) {
  const { cliente, o } = await carregarOcorrencia(params);
  const aqui = `/c/${cliente.id}/incidentes/${o.id}`;
  const fases = o.tipo ? FASES[o.tipo] : [];
  const relevancia = o.tipo === "incidente" ? avaliarRelevancia(o) : null;
  const acoes = o.acao_ids.length ? (await listarAcoes(cliente.id)).filter((a) => o.acao_ids.includes(a.id)) : [];
  const historico = (o.fases["6"]?.respostas?.historico as string[] | undefined) ?? [];

  return (
    <>
      <div className="print:hidden">
        <Cabecalho
          titulo="Relatório da ocorrência"
          descricao="Registro completo para guardar por no mínimo 5 anos e apresentar à ANPD quando solicitado."
          voltar={{ href: aqui, rotulo: o.titulo }}
          acoes={<Imprimir />}
        />
      </div>
      <article className="painel mx-auto max-w-4xl px-10 py-10 text-[13.5px] print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <h1 className="text-[17px] font-semibold">
          {o.tipo ? ROTULO_TIPO[o.tipo] : "Ocorrência"} – {o.titulo}
        </h1>
        <p className="mb-6 text-[13px] text-tinta-2">
          {cliente.razao_social} · emitido em {formatarData(new Date())}
        </p>

        <dl className="mb-6 grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-3">
          <div><dt className="rotulo">Conhecimento</dt><dd>{formatarData(o.detectado_em)}</dd></div>
          <div><dt className="rotulo">Situação</dt><dd>{o.nao_aplicavel ? "Encerrada como não aplicável" : ROTULOS.situacaoIncidente[o.situacao]}</dd></div>
          <div><dt className="rotulo">Gravidade</dt><dd>{ROTULOS.gravidade[o.gravidade]}</dd></div>
          {o.relatado_por && <div><dt className="rotulo">Relatado por</dt><dd>{o.relatado_por}</dd></div>}
          {o.encerrado_em && <div><dt className="rotulo">Encerrada em</dt><dd>{formatarData(o.encerrado_em)}</dd></div>}
          {relevancia && relevancia.relevante !== null && (
            <div><dt className="rotulo">Risco ou dano relevante</dt><dd>{relevancia.relevante ? "Sim" : "Não"}</dd></div>
          )}
        </dl>
        {o.descricao && <p className="mb-6 whitespace-pre-line">{o.descricao}</p>}

        {o.nao_aplicavel && (
          <section className="mb-6">
            <h2 className="mb-1 border-b border-tinta pb-1 text-[14px] font-semibold">Triagem</h2>
            <p className="whitespace-pre-line">{String(o.fases.triagem?.respostas?.motivo ?? "")}</p>
          </section>
        )}

        {fases.map((f) => {
          const r = o.fases[String(f.n)];
          const linhas = f.campos.map((c) => ({ c, v: respostaLegivel(c, r?.respostas?.[c.id]) })).filter((x) => x.v !== null);
          return (
            <section key={f.n} className="mb-6 break-inside-avoid">
              <h2 className="mb-2 flex items-baseline justify-between border-b border-tinta pb-1 text-[14px] font-semibold">
                <span>{f.n}. {f.nome}</span>
                <span className="text-[12px] font-normal text-tinta-2">
                  {r?.concluida_em ? `concluída em ${formatarData(r.concluida_em)}${r.concluida_por ? ` · ${r.concluida_por}` : ""}` : "não concluída"}
                </span>
              </h2>
              {linhas.length === 0 ? (
                <p className="text-tinta-3">Sem registro.</p>
              ) : (
                <dl className="space-y-1.5">
                  {linhas.map(({ c, v }) => (
                    <div key={c.id} className="grid gap-x-4 sm:grid-cols-[260px_1fr]">
                      <dt className="text-tinta-2">{c.rotulo}</dt>
                      <dd className="whitespace-pre-line">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {f.n === 6 && historico.length > 0 && (
                <div className="mt-2">
                  <div className="text-tinta-2">Avaliações anteriores</div>
                  <ul className="list-disc pl-5">{historico.map((h, i) => <li key={i}>{h}</li>)}</ul>
                </div>
              )}
            </section>
          );
        })}

        {acoes.length > 0 && (
          <section className="mb-6 break-inside-avoid">
            <h2 className="mb-2 border-b border-tinta pb-1 text-[14px] font-semibold">Ações no plano de ação</h2>
            <ul className="space-y-1">
              {acoes.map((a) => (
                <li key={a.id}>
                  {a.titulo} · {ROTULOS.situacaoAcao[a.situacao].toLowerCase()}
                  {a.prazo && ` · prazo ${formatarData(a.prazo)}`}
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="mt-10 text-[12px] text-tinta-3">
          Registro mantido conforme o art. 10 da Res. CD/ANPD nº 15/2024 (guarda por no mínimo 5 anos).
        </p>
      </article>
    </>
  );
}
