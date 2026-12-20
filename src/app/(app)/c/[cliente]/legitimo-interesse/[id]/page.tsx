import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, Pencil } from "lucide-react";
import { aprovarAvaliacaoLegitimo, enviarSalvaguardasAoPlano, excluirAvaliacaoLegitimo } from "@/app/(app)/acoes-legitimo";
import { Imprimir } from "@/componentes/botoes-cliente";
import { TextoDocumento } from "@/componentes/documento";
import { Formulario } from "@/componentes/formulario";
import { BotaoExcluir } from "@/componentes/inventario";
import { Cabecalho, Etiqueta, Secao } from "@/componentes/ui";
import { listarAcoes, obterProcesso } from "@/lib/dados";
import { avaliacoesLegitimo } from "@/lib/dados/inventario";
import { CONCLUSOES, MESES_REVISAO_LEGITIMO, ROTULO_RESPOSTA, analisar, linhasSalvaguardas, pendencias, textoLegitimo, tituloAcaoSalvaguarda } from "@/lib/legitimo-interesse";
import { formatarData, rotuloBaseLegal } from "@/lib/lgpd";
import { diaDe } from "@/lib/relatorio-mensal";
import { somarMeses } from "@/lib/revisao-riscos";
import { carregarCliente } from "../../carregar";

export const metadata = { title: "Avaliação de legítimo interesse" };

const data = (d: string) => formatarData(`${d.slice(0, 10)}T12:00:00`);

export default async function AvaliacaoLegitimoPagina({ params, searchParams }: PageProps<"/c/[cliente]/legitimo-interesse/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const { versao } = await searchParams;
  const a = await avaliacoesLegitimo.obter(id);
  if (!a || a.cliente_id !== cliente.id) notFound();
  const [processo, acoes] = await Promise.all([obterProcesso(a.processo_id), listarAcoes(cliente.id)]);
  const base = `/c/${cliente.id}/legitimo-interesse`;
  const antiga = typeof versao === "string" ? a.versoes.find((v) => String(v.versao) === versao) : undefined;
  const conteudo = antiga?.conteudo ?? textoLegitimo(a, cliente, processo);
  const an = analisar(a);
  const faltam = pendencias(a);
  const noPlano = new Set(acoes.map((x) => x.titulo));
  const salvaguardasFora = linhasSalvaguardas(a.salvaguardas).filter((l) => !noPlano.has(tituloAcaoSalvaguarda(l)));
  const acoesDaAvaliacao = acoes.filter((x) => a.acao_ids.includes(x.id));
  const hoje = diaDe(new Date());
  const trocou = processo && processo.base_legal !== "legitimo_interesse";
  const ocultos = (
    <>
      <input type="hidden" name="id" value={a.id} />
      <input type="hidden" name="cliente_id" value={cliente.id} />
    </>
  );

  return (
    <>
      <div className="print:hidden">
        <Cabecalho
          titulo={a.titulo}
          descricao={[
            processo ? `${processo.nome} · ${rotuloBaseLegal(processo.base_legal).toLowerCase()}` : "Operação excluída",
            a.situacao === "aprovado" ? `Aprovada · versão ${a.versao} em ${data(a.aprovado_em!)}` : a.versao ? `Nova versão em elaboração (aprovada: ${a.versao})` : "Rascunho",
          ].join(" · ")}
          voltar={{ href: base, rotulo: "Legítimo interesse" }}
          acoes={
            <>
              <Link href={`${base}/${a.id}/editar`} className="botao-secundario">
                <Pencil size={14} /> Editar
              </Link>
              <a href={`${base}/${a.id}/docx${antiga ? `?versao=${antiga.versao}` : ""}`} className="botao-secundario">
                <Download size={14} /> Word
              </a>
              <Imprimir />
              <BotaoExcluir acao={excluirAvaliacaoLegitimo} id={a.id} clienteId={cliente.id} oque="esta avaliação" />
            </>
          }
        />

        {antiga ? (
          <p className="mb-6 rounded-md border border-info/25 bg-info-fundo px-3 py-2 text-[13px] text-info">
            Versão {antiga.versao}, aprovada em {data(antiga.aprovado_em)}{antiga.aprovado_por ? ` por ${antiga.aprovado_por}` : ""}.{" "}
            <Link href={`${base}/${a.id}`} className="underline">Ver a atual</Link>
          </p>
        ) : (
          <div className="mb-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-4">
              <div className="painel flex flex-wrap gap-x-8 gap-y-3 px-5 py-4 text-[13.5px]">
                <div>
                  <div className="rotulo mb-1">Respostas</div>
                  {an.respondidas} de {an.total}
                </div>
                <div>
                  <div className="rotulo mb-1">Indicado pelas respostas</div>
                  {an.sugestao ? <Etiqueta tom={CONCLUSOES[an.sugestao].tom}>{CONCLUSOES[an.sugestao].rotulo}</Etiqueta> : <span className="text-tinta-3">Incompleto</span>}
                </div>
                <div>
                  <div className="rotulo mb-1">Conclusão</div>
                  {a.conclusao ? <Etiqueta tom={CONCLUSOES[a.conclusao].tom}>{CONCLUSOES[a.conclusao].rotulo}</Etiqueta> : <span className="text-tinta-3">—</span>}
                </div>
                <div>
                  <div className="rotulo mb-1">Próxima revisão</div>
                  {a.proxima_revisao ? <span className={a.proxima_revisao < hoje ? "text-perigo" : ""}>{data(a.proxima_revisao)}</span> : "—"}
                </div>
              </div>

              {a.conclusao === "desfavoravel" && a.situacao === "aprovado" && processo?.base_legal === "legitimo_interesse" && (
                <p className="rounded-md border border-perigo/20 bg-perigo-fundo px-4 py-3 text-[13px] text-perigo">
                  Avaliação desfavorável, mas o registro ainda indica legítimo interesse.{" "}
                  <Link href={`/c/${cliente.id}/inventario/${processo.id}`} className="underline">Troque a hipótese legal</Link> ou interrompa o tratamento.
                </p>
              )}
              {trocou && (
                <p className="rounded-md border border-info/25 bg-info-fundo px-4 py-3 text-[13px] text-info">
                  O registro da operação agora usa outra hipótese legal ({rotuloBaseLegal(processo.base_legal).toLowerCase()}). Esta avaliação fica como histórico.
                </p>
              )}

              {(an.impeditivas.length > 0 || an.atencao.length > 0) && (
                <div className="painel px-5 py-4 text-[13.5px]">
                  <h2 className="mb-2 font-semibold">Respostas que pesam contra o legítimo interesse</h2>
                  <ul className="space-y-1.5 text-[13px]">
                    {[...an.impeditivas, ...an.atencao].map((x) => (
                      <li key={x.pergunta.id} className="flex items-start gap-2">
                        <Etiqueta tom={an.impeditivas.includes(x) ? "perigo" : "alerta"}>{an.impeditivas.includes(x) ? "Impede" : "Atenção"}</Etiqueta>
                        <span>
                          {x.pergunta.texto} <span className="text-tinta-3">→ {ROTULO_RESPOSTA[x.resposta].toLowerCase()}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {a.situacao !== "aprovado" && faltam.length > 0 && (
                <div className="painel px-5 py-4">
                  <h2 className="mb-2 text-[13.5px] font-semibold">Falta para aprovar</h2>
                  <ul className="list-disc space-y-1 pl-5 text-[13px] text-tinta-2">
                    {faltam.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}

              {(salvaguardasFora.length > 0 || acoesDaAvaliacao.length > 0) && (
                <div className="painel px-5 py-4 text-[13.5px]">
                  <h2 className="mb-2 font-semibold">Salvaguardas no plano de ação</h2>
                  {acoesDaAvaliacao.length > 0 && (
                    <ul className="mb-3 space-y-1 text-[13px]">
                      {acoesDaAvaliacao.map((x) => (
                        <li key={x.id} className="flex items-center gap-2">
                          <Etiqueta tom={x.situacao === "concluida" ? "ok" : "neutro"}>{x.situacao === "concluida" ? "Concluída" : "No plano"}</Etiqueta>
                          {x.titulo.replace(/^Legítimo interesse: /, "")}
                        </li>
                      ))}
                    </ul>
                  )}
                  {salvaguardasFora.length > 0 && (
                    <form action={enviarSalvaguardasAoPlano} className="flex flex-wrap items-center gap-3">
                      {ocultos}
                      <span className="text-tinta-2">
                        {salvaguardasFora.length} {salvaguardasFora.length === 1 ? "salvaguarda ainda não está" : "salvaguardas ainda não estão"} no plano.
                      </span>
                      <button className="botao-secundario">Enviar ao plano</button>
                    </form>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4">
              {a.situacao !== "aprovado" && (
                <Secao titulo="Aprovação">
                  <div className="painel p-4">
                    <Formulario acao={aprovarAvaliacaoLegitimo} rotulo={a.versao ? `Aprovar versão ${a.versao + 1}` : "Aprovar"}>
                      {ocultos}
                      <label className="block">
                        <span className="legenda">Aprovado por (representante do controlador)</span>
                        <input name="aprovado_por" defaultValue={a.aprovado_por ?? ""} className="campo" />
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <label className="block">
                          <span className="legenda">Data</span>
                          <input type="date" name="aprovado_em" defaultValue={hoje} className="campo" />
                        </label>
                        <label className="block">
                          <span className="legenda">Próxima revisão</span>
                          <input type="date" name="proxima_revisao" defaultValue={somarMeses(hoje, MESES_REVISAO_LEGITIMO)} className="campo" />
                        </label>
                      </div>
                    </Formulario>
                  </div>
                </Secao>
              )}
              {a.versoes.length > 0 && (
                <Secao titulo="Versões aprovadas">
                  <ul className="painel divide-y divide-linha text-[13px]">
                    {[...a.versoes].reverse().map((v) => (
                      <li key={v.versao} className="flex items-center justify-between px-4 py-2">
                        <Link href={`${base}/${a.id}?versao=${v.versao}`} className="hover:underline">Versão {v.versao}</Link>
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
