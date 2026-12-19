import Link from "next/link";
import { notFound } from "next/navigation";
import { enviarAoPlano, excluirRiscoAvulso, registrarDecisao, salvarTratamento } from "@/app/(app)/acoes-riscos";
import { Formulario } from "@/componentes/formulario";
import { CampoRisco, Pontuacao } from "@/componentes/inventario";
import { CampoTratamento } from "@/componentes/riscos";
import { Cabecalho, Campo, Etiqueta } from "@/componentes/ui";
import { ROTULOS, formatarData } from "@/lib/lgpd";
import { ROTULO_ORIGEM, SITUACOES, rotuloResposta } from "@/lib/riscos";
import { carregarCliente } from "../../carregar";
import { carregarRiscos } from "../dados";

export const metadata = { title: "Tratamento do risco" };

export default async function TratarRisco({ params }: PageProps<"/c/[cliente]/riscos/[chave]">) {
  const cliente = await carregarCliente(params);
  const { chave } = await params;
  const item = (await carregarRiscos(cliente.id)).find((i) => i.chave === decodeURIComponent(chave));
  if (!item) notFound();
  const t = item.tratamento;
  const base = `/c/${cliente.id}`;
  const precisaDiretoria = item.residualNivel === "medio" || item.residualNivel === "alto";
  const ocultos = (
    <>
      <input type="hidden" name="cliente_id" value={cliente.id} />
      <input type="hidden" name="chave" value={item.chave} />
    </>
  );

  return (
    <>
      <Cabecalho
        titulo={item.titulo}
        descricao={`${ROTULO_ORIGEM[item.origem]}${item.area ? ` · ${item.area}` : ""}`}
        voltar={{ href: `${base}/riscos`, rotulo: "Mapa de riscos" }}
        acoes={
          item.hrefOrigem && (
            <Link href={`${base}/${item.hrefOrigem}`} className="botao-secundario">
              Abrir {ROTULO_ORIGEM[item.origem].toLowerCase()}
            </Link>
          )
        }
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,680px)_1fr]">
        <div className="painel p-5">
          <Formulario acao={salvarTratamento} rotulo="Salvar tratamento" cancelar={`${base}/riscos`}>
            {ocultos}
            {item.origem === "avulso" && (
              <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
                <Campo rotulo="Título do risco">
                  <input name="titulo" className="campo" defaultValue={item.titulo} required />
                </Campo>
                <Campo rotulo="Área">
                  <input name="area" className="campo" defaultValue={item.area ?? ""} />
                </Campo>
              </div>
            )}
            <CampoRisco
              titulo="Risco inerente e ação"
              valor={{
                risco_descricao: item.descricao,
                impacto: item.impacto,
                probabilidade: item.probabilidade,
                acao_controle: item.acao,
                acao_prazo: item.prazo,
                acao_responsavel: item.responsavel,
              }}
            />
            {item.origem !== "avulso" && (
              <p className="ajuda -mt-2">A descrição, a análise inerente e a ação são gravadas no próprio registro de origem.</p>
            )}
            <CampoTratamento
              resposta={item.resposta}
              residualImpacto={t?.residual_impacto ?? null}
              residualProbabilidade={t?.residual_probabilidade ?? null}
              justificativa={t?.justificativa ?? null}
            />
          </Formulario>
        </div>

        <aside className="space-y-5 text-[13px]">
          <div className="painel space-y-2 p-4">
            <div className="flex items-center justify-between">
              <Etiqueta tom={SITUACOES[item.situacao].tom}>{SITUACOES[item.situacao].rotulo}</Etiqueta>
            </div>
            <p className="text-tinta-2">{SITUACOES[item.situacao].ajuda}</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 pt-1">
              <dt className="text-tinta-3">Inerente</dt>
              <dd><Pontuacao impacto={item.impacto} probabilidade={item.probabilidade} /></dd>
              <dt className="text-tinta-3">Resposta</dt>
              <dd>{rotuloResposta(item.resposta) ?? "—"}</dd>
              <dt className="text-tinta-3">Residual</dt>
              <dd>
                <Pontuacao impacto={item.residualImpacto} probabilidade={item.residualProbabilidade} />
                {item.residualEstimado && <span className="ml-1 text-tinta-3">(igual ao inerente)</span>}
              </dd>
            </dl>
          </div>

          {precisaDiretoria && (
            <div className="painel p-4">
              <h2 className="mb-1 font-semibold">Decisão da diretoria</h2>
              {t?.decisao ? (
                <p className={t.decisao === "aceito" ? "mb-3 text-ok" : "mb-3 text-perigo"}>
                  {t.decisao === "aceito" ? "Risco residual aceito" : "Risco residual recusado"} por {t.decidido_por} em {formatarData(t.decidido_em)}.
                  {t.observacao_decisao && <span className="block text-tinta-2">{t.observacao_decisao}</span>}
                </p>
              ) : (
                <p className="mb-3 text-tinta-2">Risco residual acima de baixo só pode ser aceito pela diretoria.</p>
              )}
              <details open={!t?.decisao}>
                <summary className="mb-3 cursor-pointer text-tinta-2">{t?.decisao ? "Registrar nova decisão" : "Registrar decisão"}</summary>
                <Formulario acao={registrarDecisao} rotulo="Registrar">
                  {ocultos}
                  <div className="flex gap-4">
                    <label className="flex items-center gap-1.5">
                      <input type="radio" name="decisao" value="aceito" required /> Aceitar o risco
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input type="radio" name="decisao" value="rejeitado" /> Recusar (exige novas ações)
                    </label>
                  </div>
                  <Campo rotulo="Decidido por" ajuda="Nome e cargo do diretor.">
                    <input name="decidido_por" className="campo" required />
                  </Campo>
                  <Campo rotulo="Data">
                    <input type="date" name="decidido_em" className="campo" defaultValue={new Date().toISOString().slice(0, 10)} required />
                  </Campo>
                  <Campo rotulo="Observação">
                    <textarea name="observacao_decisao" rows={2} className="campo" />
                  </Campo>
                </Formulario>
              </details>
            </div>
          )}

          <div className="painel p-4">
            <h2 className="mb-1 font-semibold">Plano de ação</h2>
            {item.planoAcao ? (
              <p className="text-tinta-2">
                A ação “{item.planoAcao.titulo}” está no plano de ação ({ROTULOS.situacaoAcao[item.planoAcao.situacao].toLowerCase()}).{" "}
                <Link href={`${base}/plano`} className="underline">
                  Abrir o plano
                </Link>
                {item.planoAcao.situacao === "concluida" && !item.residualNivel && (
                  <span className="mt-1 block text-alerta">Ação concluída: avalie agora o risco residual.</span>
                )}
              </p>
            ) : item.acao ? (
              <form action={enviarAoPlano}>
                {ocultos}
                <p className="mb-2 text-tinta-2">Leve a ação para o plano de ação do cliente para acompanhar a execução.</p>
                <button className="botao-secundario">Enviar ao plano de ação</button>
              </form>
            ) : (
              <p className="text-tinta-3">Descreva uma ação de tratamento para poder enviá-la ao plano.</p>
            )}
          </div>

          {item.origem === "avulso" && (
            <form action={excluirRiscoAvulso}>
              {ocultos}
              <button className="text-[12.5px] text-perigo hover:underline">Excluir este risco</button>
            </form>
          )}
        </aside>
      </div>
    </>
  );
}
