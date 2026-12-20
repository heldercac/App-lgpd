import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, ExternalLink, Pencil } from "lucide-react";
import { enviarMedidasTransferencia, excluirTransferencia } from "@/app/(app)/acoes-transferencia";
import { Imprimir } from "@/componentes/botoes-cliente";
import { TextoDocumento } from "@/componentes/documento";
import { BotaoExcluir } from "@/componentes/inventario";
import { Cabecalho, Etiqueta } from "@/componentes/ui";
import { listarAcoes, listarProcessos } from "@/lib/dados";
import { fornecedores, sistemas, transferencias } from "@/lib/dados/inventario";
import { ANPD_CLAUSULAS, SITUACOES_TRANSFERENCIA, linhasMedidas, mecanismo, pendenciasTransferencia, situacaoTransferencia, textoTransferencia, tituloAcaoMedida } from "@/lib/transferencia";
import { carregarCliente } from "../../carregar";

export const metadata = { title: "Transferência internacional" };

export default async function TransferenciaPagina({ params }: PageProps<"/c/[cliente]/transferencias/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const t = await transferencias.obter(id);
  if (!t || t.cliente_id !== cliente.id) notFound();
  const [processos, acoes, fo, si] = await Promise.all([
    listarProcessos(cliente.id),
    listarAcoes(cliente.id),
    t.fornecedor_id ? fornecedores.obter(t.fornecedor_id) : null,
    t.sistema_id ? sistemas.obter(t.sistema_id) : null,
  ]);
  const base = `/c/${cliente.id}/transferencias`;
  const s = situacaoTransferencia(t);
  const m = mecanismo(t.mecanismo);
  const faltam = pendenciasTransferencia(t);
  const noPlano = new Set(acoes.map((a) => a.titulo));
  const fora = linhasMedidas(t.medidas).filter((l) => !noPlano.has(tituloAcaoMedida(l)));
  const acoesDela = acoes.filter((a) => t.acao_ids.includes(a.id));

  return (
    <>
      <div className="print:hidden">
        <Cabecalho
          titulo={t.destinatario}
          descricao={[t.paises ?? "País não informado", m?.rotulo ?? "sem mecanismo"].join(" · ")}
          voltar={{ href: base, rotulo: "Transferência internacional" }}
          acoes={
            <>
              <Link href={`${base}/${t.id}/editar`} className="botao-secundario">
                <Pencil size={14} /> Editar
              </Link>
              <a href={`${base}/${t.id}/docx`} className="botao-secundario">
                <Download size={14} /> Word
              </a>
              <Imprimir />
              <BotaoExcluir acao={excluirTransferencia} id={t.id} clienteId={cliente.id} oque="esta transferência" />
            </>
          }
        />
        <div className="mb-8 grid gap-4 xl:grid-cols-2">
          <div className="space-y-4">
            <div className="painel flex flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 text-[13.5px]">
              <div>
                <div className="rotulo mb-1">Situação</div>
                <Etiqueta tom={SITUACOES_TRANSFERENCIA[s].tom}>{SITUACOES_TRANSFERENCIA[s].rotulo}</Etiqueta>
              </div>
              <div>
                <div className="rotulo mb-1">Mecanismo</div>
                {m ? `${m.rotulo} (${m.artigo})` : "—"}
              </div>
            </div>
            {faltam.length > 0 && (
              <div className="painel px-5 py-4">
                <h2 className="mb-2 text-[13.5px] font-semibold">Pendências</h2>
                <ul className="list-disc space-y-1 pl-5 text-[13px] text-tinta-2">
                  {faltam.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="space-y-4">
            {m && (
              <div className="painel px-5 py-4 text-[13px] text-tinta-2">
                <h2 className="mb-1 text-[13.5px] font-semibold text-tinta">Orientação do mecanismo</h2>
                <p>{m.orientacao}</p>
                {m.id === "clausulas_padrao" && (
                  <a href={ANPD_CLAUSULAS} target="_blank" rel="noreferrer" className="link mt-2 inline-flex items-center gap-1">
                    Site da ANPD <ExternalLink size={12} />
                  </a>
                )}
              </div>
            )}
            {(fora.length > 0 || acoesDela.length > 0) && (
              <div className="painel px-5 py-4 text-[13.5px]">
                <h2 className="mb-2 font-semibold">Medidas no plano de ação</h2>
                {acoesDela.length > 0 && (
                  <ul className="mb-3 space-y-1 text-[13px]">
                    {acoesDela.map((a) => (
                      <li key={a.id} className="flex items-center gap-2">
                        <Etiqueta tom={a.situacao === "concluida" ? "ok" : "neutro"}>{a.situacao === "concluida" ? "Concluída" : "No plano"}</Etiqueta>
                        {a.titulo.replace(/^Transferência internacional: /, "")}
                      </li>
                    ))}
                  </ul>
                )}
                {fora.length > 0 && (
                  <form action={enviarMedidasTransferencia} className="flex flex-wrap items-center gap-3">
                    <input type="hidden" name="id" value={t.id} />
                    <input type="hidden" name="cliente_id" value={cliente.id} />
                    <span className="text-tinta-2">{fora.length} {fora.length === 1 ? "medida ainda não está" : "medidas ainda não estão"} no plano.</span>
                    <button className="botao-secundario">Enviar ao plano</button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <article className="painel mx-auto max-w-4xl px-10 py-10 print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <TextoDocumento conteudo={textoTransferencia(t, cliente, processos, fo, si)} />
      </article>
    </>
  );
}
