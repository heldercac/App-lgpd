import Link from "next/link";
import { notFound } from "next/navigation";
import { CopiarLink, Imprimir } from "@/componentes/botoes-cliente";
import { Questionario } from "@/componentes/questionario";
import { Cabecalho, Etiqueta, Vazio } from "@/componentes/ui";
import { obterAvaliacao } from "@/lib/dados";
import { formatarData } from "@/lib/lgpd";
import { ROTULO_RESPOSTA, calcularResultado, faixaMaturidade, obterModelo, resultadoOperador } from "@/lib/questionarios/modelos";
import { fornecedores } from "@/lib/dados/inventario";
import { gerarPlano, reabrir, salvarQuestionario } from "@/app/(app)/acoes-questionarios";
import { carregarCliente } from "../../carregar";

export const metadata = { title: "Diagnóstico" };

const COR_BARRA = { perigo: "bg-perigo", alerta: "bg-alerta", info: "bg-info", ok: "bg-ok", neutro: "bg-linha-forte" } as const;

export default async function Diagnostico({ params, searchParams }: PageProps<"/c/[cliente]/diagnosticos/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const { ver } = await searchParams;
  const avaliacao = await obterAvaliacao(id);
  const modelo = avaliacao && obterModelo(avaliacao.modelo);
  if (!avaliacao || !modelo || avaliacao.cliente_id !== cliente.id) notFound();

  const respondida = avaliacao.situacao === "respondida";
  const modoResultado = respondida && ver !== "responder";
  const resultado = calcularResultado(modelo, avaliacao.respostas);
  const operador = avaliacao.fornecedor_id ? await fornecedores.obter(avaliacao.fornecedor_id) : null;
  const faixa = operador ? (resultadoOperador(resultado.geral) ?? faixaMaturidade(null)) : faixaMaturidade(resultado.geral);
  const voltar = operador
    ? { href: `/c/${cliente.id}/inventario/fornecedores/${operador.id}`, rotulo: operador.nome }
    : { href: `/c/${cliente.id}/diagnosticos`, rotulo: "Diagnósticos" };

  return (
    <>
      <Cabecalho
        titulo={avaliacao.titulo}
        descricao={
          <>
            {modelo.nome} · {cliente.nome}
            {avaliacao.respondente_nome && <> · respondido por {avaliacao.respondente_nome}</>}
            {respondida && <> em {formatarData(avaliacao.respondida_em)}</>}
          </>
        }
        voltar={voltar}
        acoes={
          <div className="flex gap-2 print:hidden">
            {modoResultado ? (
              <>
                <form action={reabrir}>
                  <input type="hidden" name="id" value={avaliacao.id} />
                  <input type="hidden" name="cliente_id" value={cliente.id} />
                  <button className="botao-secundario">Reabrir respostas</button>
                </form>
                <Imprimir />
              </>
            ) : (
              <CopiarLink caminho={`/q/${avaliacao.token}`} />
            )}
          </div>
        }
      />

      {!modoResultado ? (
        <>
          <p className="mb-6 max-w-3xl text-[13.5px] text-tinta-2 print:hidden">
            {operador
              ? "Envie o link para o operador responder sem login, ou preencha aqui com base nos documentos que ele apresentar."
              : "Preencha aqui com o cliente ou envie o link para ele responder sozinho, sem precisar de login."} As respostas aparecem nesta
            tela. Link: <Link href={`/q/${avaliacao.token}`} target="_blank" className="link font-mono text-[12.5px]">/q/{avaliacao.token}</Link>
          </p>
          <Questionario
            modelo={modelo}
            respostasIniciais={avaliacao.respostas}
            acao={salvarQuestionario}
            campos={{ id: avaliacao.id }}
          />
        </>
      ) : (
        <>
          <div className="mb-8 grid gap-8 lg:grid-cols-[260px_1fr]">
            <div className="painel flex flex-col justify-center p-5">
              <div className="rotulo">{operador ? "Nota da avaliação" : "Índice de maturidade"}</div>
              <div className="mt-2 text-[44px] font-semibold leading-none tracking-[-0.03em]">{resultado.geral}%</div>
              <div className="mt-3"><Etiqueta tom={faixa.tom}>{faixa.rotulo}</Etiqueta></div>
              <p className="mt-4 text-[12.5px] leading-snug text-tinta-3">
                Ponderado pelo peso de cada item. Obrigações legais diretas contam três vezes mais que boas práticas. Itens “não se
                aplica” ficam fora do cálculo.
              </p>
            </div>

            <div className="painel p-5">
              <div className="rotulo mb-3">Por área</div>
              <div className="space-y-2.5">
                {resultado.porArea.map(({ area, nota }) => {
                  const f = faixaMaturidade(nota);
                  return (
                    <div key={area.id} className="grid grid-cols-[230px_1fr_44px] items-center gap-3 text-[13.5px]">
                      <span className="truncate text-tinta-2">{area.nome}</span>
                      <div className="h-2 overflow-hidden rounded-sm bg-lateral">
                        <div className={`h-full ${COR_BARRA[f.tom]}`} style={{ width: `${nota ?? 0}%` }} />
                      </div>
                      <span className="text-right font-medium">{nota === null ? "—" : `${nota}%`}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <section>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-[15px] font-semibold">
                Lacunas encontradas <span className="font-normal text-tinta-3">· {resultado.lacunas.length}</span>
              </h2>
              <div className="print:hidden">
                {avaliacao.plano_gerado ? (
                  <Link href={`/c/${cliente.id}/plano`} className="text-[13px] text-tinta-3 hover:text-tinta">
                    Plano de ação já gerado. Ver plano →
                  </Link>
                ) : resultado.lacunas.length > 0 ? (
                  <form action={gerarPlano}>
                    <input type="hidden" name="id" value={avaliacao.id} />
                    <button className="botao">Gerar plano de ação ({resultado.lacunas.length} ações)</button>
                  </form>
                ) : null}
              </div>
            </div>

            <div className="painel overflow-hidden">
              {resultado.lacunas.length === 0 ? (
                <Vazio>Nenhuma lacuna. Todos os itens foram atendidos.</Vazio>
              ) : (
                <table className="tabela">
                  <thead>
                    <tr>
                      <th>Situação encontrada</th>
                      <th className="w-[110px]">Resposta</th>
                      <th>Ação recomendada</th>
                      <th className="w-[130px]">Fundamento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultado.lacunas.map((l) => (
                      <tr key={l.pergunta.id}>
                        <td className="max-w-[340px]">
                          {l.pergunta.texto}
                          <div className="text-[12px] text-tinta-3">
                            {l.area.nome}
                            {l.pergunta.peso === 3 && <> · <span className="text-perigo">obrigação legal</span></>}
                          </div>
                          {l.obs && <div className="mt-1 text-[12.5px] italic text-tinta-2">“{l.obs}”</div>}
                        </td>
                        <td>
                          <Etiqueta tom={l.valor === "nao" ? "perigo" : "alerta"}>{ROTULO_RESPOSTA[l.valor]}</Etiqueta>
                        </td>
                        <td className="max-w-[320px] text-tinta-2">{l.pergunta.acao}</td>
                        <td className="text-tinta-3">{l.pergunta.fundamento}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </>
      )}
    </>
  );
}
