import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, Pencil } from "lucide-react";
import { aprovarRelatorioImpacto, enviarMedidasAoPlano, excluirRelatorioImpacto, mudarSituacaoImpacto } from "@/app/(app)/acoes-impacto";
import { Imprimir } from "@/componentes/botoes-cliente";
import { TextoDocumento } from "@/componentes/documento";
import { Formulario } from "@/componentes/formulario";
import { BotaoExcluir } from "@/componentes/inventario";
import { Cabecalho, Etiqueta, Secao } from "@/componentes/ui";
import { listarAcoes, listarProcessos } from "@/lib/dados";
import { relatoriosImpacto } from "@/lib/dados/inventario";
import { MESES_REVISAO_IMPACTO, SITUACOES_IMPACTO, ehAltoRisco, medidasParaPlano, pendencias, resumoRiscosImpacto, textoImpacto } from "@/lib/impacto";
import { formatarData } from "@/lib/lgpd";
import { diaDe } from "@/lib/relatorio-mensal";
import { somarMeses } from "@/lib/revisao-riscos";
import { carregarCliente } from "../../carregar";

export const metadata = { title: "Relatório de impacto" };

const data = (d: string) => formatarData(`${d.slice(0, 10)}T12:00:00`);

export default async function RelatorioImpactoPagina({ params, searchParams }: PageProps<"/c/[cliente]/impacto/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const { versao } = await searchParams;
  const [r, processos, acoes] = await Promise.all([relatoriosImpacto.obter(id), listarProcessos(cliente.id), listarAcoes(cliente.id)]);
  if (!r || r.cliente_id !== cliente.id) notFound();
  const base = `/c/${cliente.id}/impacto`;
  const antiga = typeof versao === "string" ? r.versoes.find((v) => String(v.versao) === versao) : undefined;
  const conteudo = antiga?.conteudo ?? textoImpacto(r, cliente, processos);
  const faltam = pendencias(r);
  const resumo = resumoRiscosImpacto(r.riscos);
  const paraPlano = medidasParaPlano(r, new Set(acoes.map((a) => a.titulo)));
  const acoesDoRelatorio = acoes.filter((a) => r.acao_ids.includes(a.id));
  const hoje = diaDe(new Date());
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
          titulo={r.titulo}
          descricao={[r.codigo, `${SITUACOES_IMPACTO[r.situacao].rotulo}${r.versao ? ` · versão ${r.versao} aprovada em ${data(r.aprovado_em!)}` : ""}`, ehAltoRisco(r.criterios) ? "alto risco" : null]
            .filter(Boolean)
            .join(" · ")}
          voltar={{ href: base, rotulo: "Relatório de impacto" }}
          acoes={
            <>
              <Link href={`${base}/${r.id}/editar`} className="botao-secundario">
                <Pencil size={14} /> Editar
              </Link>
              <a href={`${base}/${r.id}/docx${antiga ? `?versao=${antiga.versao}` : ""}`} className="botao-secundario">
                <Download size={14} /> Word
              </a>
              <Imprimir />
              <BotaoExcluir acao={excluirRelatorioImpacto} id={r.id} clienteId={cliente.id} oque="este relatório de impacto" />
            </>
          }
        />

        {antiga ? (
          <p className="mb-6 rounded-md border border-info/25 bg-info-fundo px-3 py-2 text-[13px] text-info">
            Versão {antiga.versao}, aprovada em {data(antiga.aprovado_em)}{antiga.aprovado_por ? ` por ${antiga.aprovado_por}` : ""}.{" "}
            <Link href={`${base}/${r.id}`} className="underline">Ver a atual</Link>
          </p>
        ) : (
          <div className="mb-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-4">
              <div className="painel flex flex-wrap gap-x-8 gap-y-3 px-5 py-4 text-[13.5px]">
                <div>
                  <div className="rotulo mb-1">Situação</div>
                  <Etiqueta tom={SITUACOES_IMPACTO[r.situacao].tom}>{SITUACOES_IMPACTO[r.situacao].rotulo}</Etiqueta>
                </div>
                <div>
                  <div className="rotulo mb-1">Riscos</div>
                  {resumo.total} identificados
                </div>
                <div>
                  <div className="rotulo mb-1">Inerente → residual (alto)</div>
                  {resumo.inerente.alto} → {resumo.residual.alto}
                </div>
                <div>
                  <div className="rotulo mb-1">Próxima revisão</div>
                  {r.proxima_revisao ? <span className={r.proxima_revisao < hoje ? "text-perigo" : ""}>{data(r.proxima_revisao)}</span> : "—"}
                </div>
              </div>

              {r.situacao !== "aprovado" && faltam.length > 0 && (
                <div className="painel px-5 py-4">
                  <h2 className="mb-2 text-[13.5px] font-semibold">Falta para aprovar</h2>
                  <ul className="list-disc space-y-1 pl-5 text-[13px] text-tinta-2">
                    {faltam.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  <p className="ajuda mt-2">Trechos entre colchetes duplos no texto também precisam ser completados.</p>
                </div>
              )}

              {(paraPlano.length > 0 || acoesDoRelatorio.length > 0) && (
                <div className="painel px-5 py-4 text-[13.5px]">
                  <h2 className="mb-2 font-semibold">Medidas planejadas no plano de ação</h2>
                  {acoesDoRelatorio.length > 0 && (
                    <ul className="mb-3 space-y-1 text-[13px]">
                      {acoesDoRelatorio.map((a) => (
                        <li key={a.id} className="flex items-center gap-2">
                          <Etiqueta tom={a.situacao === "concluida" ? "ok" : "neutro"}>{a.situacao === "concluida" ? "Concluída" : "No plano"}</Etiqueta>
                          {a.titulo.replace(/^Relatório de impacto: /, "")}
                        </li>
                      ))}
                    </ul>
                  )}
                  {paraPlano.length > 0 && (
                    <form action={enviarMedidasAoPlano} className="flex flex-wrap items-center gap-3">
                      {ocultos}
                      <span className="text-tinta-2">
                        {paraPlano.length} {paraPlano.length === 1 ? "medida planejada ainda não está" : "medidas planejadas ainda não estão"} no plano.
                      </span>
                      <button className="botao-secundario">Enviar ao plano</button>
                    </form>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4">
              {r.situacao === "rascunho" && (
                <form action={mudarSituacaoImpacto} className="painel flex items-center justify-between gap-3 px-5 py-4 text-[13.5px]">
                  {ocultos}
                  <input type="hidden" name="situacao" value="em_revisao" />
                  <span className="text-tinta-2">Pronto para o encarregado e a diretoria lerem?</span>
                  <button className="botao-secundario">Enviar para revisão</button>
                </form>
              )}
              {r.situacao !== "aprovado" && (
                <Secao titulo="Aprovação">
                  <div className="painel p-4">
                    <Formulario acao={aprovarRelatorioImpacto} rotulo={r.versao ? `Aprovar versão ${r.versao + 1}` : "Aprovar"}>
                      {ocultos}
                      <label className="block">
                        <span className="legenda">Aprovado por (representante do controlador)</span>
                        <input name="aprovado_por" defaultValue={r.aprovado_por ?? ""} className="campo" />
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <label className="block">
                          <span className="legenda">Data</span>
                          <input type="date" name="aprovado_em" defaultValue={hoje} className="campo" />
                        </label>
                        <label className="block">
                          <span className="legenda">Próxima revisão</span>
                          <input type="date" name="proxima_revisao" defaultValue={somarMeses(hoje, MESES_REVISAO_IMPACTO)} className="campo" />
                        </label>
                      </div>
                      <p className="ajuda">
                        Revise a cada {MESES_REVISAO_IMPACTO} meses ou antes, se o tratamento mudar (nova finalidade, novo sistema, novo
                        terceiro, incidente).
                      </p>
                    </Formulario>
                  </div>
                </Secao>
              )}
              {r.versoes.length > 0 && (
                <Secao titulo="Versões aprovadas">
                  <ul className="painel divide-y divide-linha text-[13px]">
                    {[...r.versoes].reverse().map((v) => (
                      <li key={v.versao} className="flex items-center justify-between px-4 py-2">
                        <Link href={`${base}/${r.id}?versao=${v.versao}`} className="hover:underline">
                          Versão {v.versao}
                        </Link>
                        <span className="text-tinta-3">
                          {data(v.aprovado_em)}
                          {v.aprovado_por ? ` · ${v.aprovado_por}` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Secao>
              )}
            </div>
          </div>
        )}
      </div>

      <article className="painel mx-auto max-w-4xl px-10 py-10 print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <TextoDocumento conteudo={conteudo} />
      </article>
    </>
  );
}
