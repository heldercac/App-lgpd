import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarPlus, Download, Pencil, Users } from "lucide-react";
import { enviarReforcoAoPlano, excluirAcaoEducativa, planejarProxima } from "@/app/(app)/acoes-educacao";
import { Imprimir } from "@/componentes/botoes-cliente";
import { TextoDocumento } from "@/componentes/documento";
import { BotaoExcluir } from "@/componentes/inventario";
import { Cabecalho, Etiqueta } from "@/componentes/ui";
import { listarAcoes } from "@/lib/dados";
import { acoesEducativas } from "@/lib/dados/inventario";
import { ROTULO_EFICACIA, SITUACOES_ACAO, TIPOS_ACAO, br, pendencias, presenca, situacaoEficacia, textoRegistro, tituloAcaoReforco } from "@/lib/acoes-educativas";
import { diaDe } from "@/lib/relatorio-mensal";
import { carregarCliente } from "../../carregar";

export const metadata = { title: "Ação educativa" };

export default async function AcaoEducativaPagina({ params }: PageProps<"/c/[cliente]/acoes-educativas/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const a = await acoesEducativas.obter(id);
  if (!a || a.cliente_id !== cliente.id) notFound();
  const acoes = await listarAcoes(cliente.id);
  const hoje = diaDe(new Date());
  const base = `/c/${cliente.id}/acoes-educativas`;
  const p = presenca(a);
  const ef = situacaoEficacia(a, hoje);
  const faltam = pendencias(a, hoje);
  const reforco = acoes.filter((x) => a.acao_ids.includes(x.id) || x.titulo === tituloAcaoReforco(a));
  const pedeReforco = a.eficacia_resultado === "parcial" || a.eficacia_resultado === "nao_eficaz";

  return (
    <>
      <div className="print:hidden">
        <Cabecalho
          titulo={a.titulo}
          descricao={[TIPOS_ACAO[a.tipo].rotulo, br(a.data), a.areas.length ? a.areas.join(", ") : "todas as áreas"].join(" · ")}
          voltar={{ href: base, rotulo: "Ações educativas" }}
          acoes={
            <>
              <Link href={`${base}/${a.id}/editar`} className="botao-secundario">
                <Pencil size={14} /> Editar
              </Link>
              <a href={`${base}/${a.id}/docx`} className="botao-secundario">
                <Download size={14} /> Word
              </a>
              {a.tipo !== "comunicado" && (
                <a href={`${base}/${a.id}/docx?doc=presenca`} className="botao-secundario">
                  <Users size={14} /> Lista de presença
                </a>
              )}
              <Imprimir />
              <BotaoExcluir acao={excluirAcaoEducativa} id={a.id} clienteId={cliente.id} oque="esta ação educativa" />
            </>
          }
        />
        <div className="mb-8 grid gap-4 xl:grid-cols-2">
          <div className="space-y-4">
            <div className="painel flex flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 text-[13.5px]">
              <div>
                <div className="rotulo mb-1">Situação</div>
                <Etiqueta tom={SITUACOES_ACAO[a.situacao].tom}>{SITUACOES_ACAO[a.situacao].rotulo}</Etiqueta>
              </div>
              <div>
                <div className="rotulo mb-1">Presença</div>
                {p.total ? `${p.presentes} de ${p.total}${p.pct !== null ? ` (${p.pct}%)` : ""}` : "—"}
                {p.media !== null && <span className="text-tinta-3"> · nota média {p.media}</span>}
              </div>
              <div>
                <div className="rotulo mb-1">Eficácia</div>
                {ef === "nao_se_aplica" ? "Não se aplica" : <Etiqueta tom={ROTULO_EFICACIA[ef].tom}>{ROTULO_EFICACIA[ef].rotulo}</Etiqueta>}
              </div>
            </div>
            {faltam.length > 0 && (
              <div className="painel px-5 py-4">
                <h2 className="mb-2 text-[13.5px] font-semibold">Pendências</h2>
                <ul className="list-disc space-y-1 pl-5 text-[13px] text-tinta-2">
                  {faltam.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="space-y-4">
            {(pedeReforco || reforco.length > 0) && (
              <div className="painel px-5 py-4 text-[13.5px]">
                <h2 className="mb-2 font-semibold">Reforço no plano de ação</h2>
                {reforco.length > 0 ? (
                  <ul className="space-y-1 text-[13px]">
                    {reforco.map((x) => (
                      <li key={x.id} className="flex items-center gap-2">
                        <Etiqueta tom={x.situacao === "concluida" ? "ok" : "neutro"}>{x.situacao === "concluida" ? "Concluída" : "No plano"}</Etiqueta>
                        {x.titulo}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <form action={enviarReforcoAoPlano} className="flex flex-wrap items-center gap-3">
                    <input type="hidden" name="id" value={a.id} />
                    <input type="hidden" name="cliente_id" value={cliente.id} />
                    <span className="text-tinta-2">A eficácia não foi plena. Registre o reforço como ação do plano.</span>
                    <button className="botao-secundario">Enviar ao plano</button>
                  </form>
                )}
              </div>
            )}
            {a.situacao === "realizada" && a.tipo !== "comunicado" && (
              <div className="painel px-5 py-4 text-[13.5px]">
                <h2 className="mb-1 font-semibold">Próxima edição</h2>
                <p className="mb-3 text-[13px] text-tinta-2">Cria a reciclagem para as mesmas áreas e temas, 12 meses depois, já como planejada.</p>
                <form action={planejarProxima}>
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="cliente_id" value={cliente.id} />
                  <button className="botao-secundario">
                    <CalendarPlus size={14} /> Planejar próxima
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
      <article className="painel mx-auto max-w-4xl px-10 py-10 print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <TextoDocumento conteudo={textoRegistro(a, cliente, hoje)} />
      </article>
    </>
  );
}
