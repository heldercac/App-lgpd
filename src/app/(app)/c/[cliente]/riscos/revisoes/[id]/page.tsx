import { notFound } from "next/navigation";
import { enviarPropostas, excluirRevisao, registrarApresentacao } from "@/app/(app)/acoes-revisao-riscos";
import { Imprimir } from "@/componentes/botoes-cliente";
import { BotaoExcluir } from "@/componentes/inventario";
import { Cabecalho, Etiqueta, tomRisco } from "@/componentes/ui";
import { listarAcoes } from "@/lib/dados";
import { revisoesRiscos } from "@/lib/dados/inventario";
import { ROTULOS, formatarData } from "@/lib/lgpd";
import { DIAS_PARA_PROPOSTAS, comparar, linhasPropostas, somarDias } from "@/lib/revisao-riscos";
import { ROTULO_ORIGEM, SITUACOES, type SituacaoRisco } from "@/lib/riscos";
import { diaDe } from "@/lib/relatorio-mensal";
import { carregarCliente } from "../../../carregar";
import { Comparacao } from "../comparacao";

export const metadata = { title: "Ata da revisão do mapa de riscos" };

const data = (d: string) => formatarData(`${d}T12:00:00`);
const ROTULO_NIVEL = { baixo: "Baixo", medio: "Médio", alto: "Alto" } as const;

export default async function AtaRevisao({ params }: PageProps<"/c/[cliente]/riscos/revisoes/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const [r, todas, acoes] = await Promise.all([revisoesRiscos.obter(id), revisoesRiscos.listar(cliente.id), listarAcoes(cliente.id)]);
  if (!r || r.cliente_id !== cliente.id) notFound();
  const anterior = todas.filter((x) => x.realizada_em < r.realizada_em).sort((a, b) => b.realizada_em.localeCompare(a.realizada_em))[0] ?? null;
  const acoesDaRevisao = acoes.filter((a) => r.acao_ids.includes(a.id));
  const titulosEnviados = new Set(acoesDaRevisao.map((a) => a.titulo));
  const propostas = linhasPropostas(r.propostas);
  const pendentes = propostas.filter((p) => !titulosEnviados.has(p)).length;
  const relevantes = [...r.riscos].filter((x) => x.nivel !== "baixo").sort((a, b) => (b.pontos ?? 0) - (a.pontos ?? 0));
  const base = `/c/${cliente.id}/riscos/revisoes`;
  const ocultos = (
    <>
      <input type="hidden" name="id" value={r.id} />
      <input type="hidden" name="cliente_id" value={cliente.id} />
    </>
  );

  return (
    <>
      <div className="print:hidden">
        <Cabecalho
          titulo={`Revisão de ${data(r.realizada_em)}`}
          descricao="Ata da revisão do mapa de riscos, com o retrato dos riscos na data."
          voltar={{ href: base, rotulo: "Revisões do mapa de riscos" }}
          acoes={
            <>
              <Imprimir />
              <BotaoExcluir acao={excluirRevisao} id={r.id} clienteId={cliente.id} oque="esta revisão" />
            </>
          }
        />
        <div className="mb-6 flex flex-wrap gap-4">
          {!r.apresentada_diretoria_em && (
            <form action={registrarApresentacao} className="painel flex flex-wrap items-end gap-2 px-4 py-3 text-[13.5px]">
              {ocultos}
              <label>
                <span className="legenda">Apresentada à diretoria em</span>
                <input type="date" name="apresentada_diretoria_em" defaultValue={diaDe(new Date())} className="campo" />
              </label>
              <button className="botao-secundario">Registrar</button>
            </form>
          )}
          {pendentes > 0 && (
            <form action={enviarPropostas} className="painel flex items-center gap-3 px-4 py-3 text-[13.5px]">
              {ocultos}
              <span>{pendentes} {pendentes === 1 ? "proposta ainda não está" : "propostas ainda não estão"} no plano de ação.</span>
              <button className="botao-secundario">Enviar ao plano</button>
            </form>
          )}
        </div>
      </div>

      <article className="painel mx-auto max-w-4xl px-10 py-10 text-[13.5px] leading-relaxed print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <h1 className="text-[17px] font-semibold">Ata de revisão do mapa de riscos à privacidade</h1>
        <p className="mb-6 text-[13px] text-tinta-2">{cliente.razao_social}</p>

        <dl className="mb-6 grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-4">
          <div><dt className="rotulo">Data</dt><dd>{data(r.realizada_em)}</dd></div>
          <div><dt className="rotulo">Revisão anterior</dt><dd>{anterior ? data(anterior.realizada_em) : "Primeira revisão"}</dd></div>
          <div><dt className="rotulo">Apresentada à diretoria</dt><dd>{r.apresentada_diretoria_em ? data(r.apresentada_diretoria_em) : "Ainda não"}</dd></div>
          <div><dt className="rotulo">Próxima revisão</dt><dd>{data(r.proxima_em)}</dd></div>
        </dl>
        {r.participantes && <p className="mb-5"><span className="font-semibold">Participantes:</span> {r.participantes}</p>}

        <h2 className="mb-2 border-b border-tinta pb-1 text-[14px] font-semibold">1. Situação do mapa na data</h2>
        <p className="mb-5">
          {r.resumo.total} riscos analisados: {r.resumo.altos} com risco inerente alto e {r.resumo.medios} com médio. {r.resumo.semTratamento} sem tratamento,{" "}
          {r.resumo.aguardando} aguardando decisão da diretoria e {r.resumo.residualAcimaDeBaixo} com risco residual acima de baixo.
        </p>

        <h2 className="mb-2 border-b border-tinta pb-1 text-[14px] font-semibold">2. Mudanças desde a revisão anterior</h2>
        <div className="mb-5">
          {anterior ? <Comparacao c={comparar(anterior.riscos, r.riscos)} rotuloDepois="mais nesta revisão" /> : <p>Primeira revisão: sem base de comparação.</p>}
        </div>
        {r.contexto && (
          <>
            <h3 className="mb-1 font-semibold">Mudanças no período</h3>
            <p className="mb-5 whitespace-pre-line">{r.contexto}</p>
          </>
        )}

        <h2 className="mb-2 border-b border-tinta pb-1 text-[14px] font-semibold">3. Riscos médios e altos</h2>
        {relevantes.length === 0 ? (
          <p className="mb-5">Nenhum risco médio ou alto.</p>
        ) : (
          <table className="mb-5 w-full border-collapse text-[12.5px]">
            <thead>
              <tr className="border-b border-tinta text-left">
                <th className="py-1.5 pr-2 font-semibold">Risco</th>
                <th className="py-1.5 pr-2 font-semibold">Inerente</th>
                <th className="py-1.5 pr-2 font-semibold">Residual</th>
                <th className="py-1.5 font-semibold">Situação</th>
              </tr>
            </thead>
            <tbody>
              {relevantes.map((x) => (
                <tr key={x.chave} className="break-inside-avoid border-b border-linha align-top">
                  <td className="py-1.5 pr-2">{x.titulo}<div className="text-tinta-3">{ROTULO_ORIGEM[x.origem]}</div></td>
                  <td className="py-1.5 pr-2">{x.nivel && <Etiqueta tom={tomRisco(x.nivel)}>{x.pontos} {ROTULO_NIVEL[x.nivel]}</Etiqueta>}</td>
                  <td className="py-1.5 pr-2">{x.residualNivel ? <Etiqueta tom={tomRisco(x.residualNivel)}>{x.residualPontos} {ROTULO_NIVEL[x.residualNivel]}</Etiqueta> : "—"}</td>
                  <td className="py-1.5">{SITUACOES[x.situacao as SituacaoRisco]?.rotulo ?? x.situacao}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <h2 className="mb-2 border-b border-tinta pb-1 text-[14px] font-semibold">4. Conclusões</h2>
        <p className="mb-5 whitespace-pre-line">{r.conclusoes}</p>

        <h2 className="mb-2 border-b border-tinta pb-1 text-[14px] font-semibold">5. Propostas de ação</h2>
        {propostas.length === 0 ? (
          <p className="mb-5">Nenhuma proposta.</p>
        ) : (
          <>
            <ul className="mb-2 space-y-1">
              {propostas.map((p) => {
                const a = acoesDaRevisao.find((x) => x.titulo === p);
                return (
                  <li key={p} className="flex flex-wrap items-center justify-between gap-2">
                    <span>• {p}</span>
                    <span className="text-[12.5px] text-tinta-2">
                      {a ? `${ROTULOS.situacaoAcao[a.situacao]}${a.prazo ? ` · prazo ${formatarData(`${a.prazo}T12:00:00`)}` : ""}` : "não enviada ao plano"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mb-5 text-[12.5px] text-tinta-3">Prazo das propostas: {data(somarDias(r.realizada_em, DIAS_PARA_PROPOSTAS))} ({DIAS_PARA_PROPOSTAS} dias da revisão).</p>
          </>
        )}

        <div className="mt-14 grid grid-cols-2 gap-10 text-center text-[12.5px]">
          <div className="border-t border-tinta pt-1">{cliente.encarregado_nome ?? "Encarregado"}</div>
          <div className="border-t border-tinta pt-1">Diretoria</div>
        </div>
        {r.registrado_por && <p className="mt-6 text-[12px] text-tinta-3">Registrada por {r.registrado_por} em {formatarData(r.criado_em)}.</p>}
      </article>
    </>
  );
}
