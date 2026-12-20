import { notFound } from "next/navigation";
import { salvarTransferencia } from "@/app/(app)/acoes-transferencia";
import { Formulario } from "@/componentes/formulario";
import { Marcadores } from "@/componentes/inventario";
import { Cabecalho, Campo } from "@/componentes/ui";
import { listarProcessos } from "@/lib/dados";
import { fornecedores, sistemas, transferencias } from "@/lib/dados/inventario";
import { MECANISMOS, PERGUNTAS_TRANSFERENCIA, ROTULO_RESPOSTA } from "@/lib/transferencia";
import { carregarCliente } from "../../../carregar";

export const metadata = { title: "Editar transferência internacional" };

const opcao =
  "cursor-pointer rounded-campo border border-linha-forte bg-superficie px-2.5 py-1 text-[13px] text-tinta-2 has-[:checked]:border-marca has-[:checked]:bg-marca-clara has-[:checked]:text-marca";

function Bloco({ titulo, ajuda, children }: { titulo: string; ajuda?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 border-t border-linha pt-5 first:border-t-0 first:pt-0">
      <div>
        <h2 className="text-[14.5px] font-semibold">{titulo}</h2>
        {ajuda && <p className="ajuda mt-0.5">{ajuda}</p>}
      </div>
      {children}
    </section>
  );
}

export default async function EditarTransferencia({ params }: PageProps<"/c/[cliente]/transferencias/[id]/editar">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const t = await transferencias.obter(id);
  if (!t || t.cliente_id !== cliente.id) notFound();
  const [processos, fo, si] = await Promise.all([listarProcessos(cliente.id), fornecedores.listar(cliente.id), sistemas.listar(cliente.id)]);
  const voltar = `/c/${cliente.id}/transferencias/${t.id}`;

  return (
    <>
      <Cabecalho titulo={t.destinatario} descricao="Transferência internacional de dados pessoais (arts. 33 a 36)." voltar={{ href: voltar, rotulo: "Transferência" }} />
      <div className="max-w-4xl">
        <Formulario acao={salvarTransferencia} rotulo="Salvar" cancelar={voltar}>
          <input type="hidden" name="id" value={t.id} />
          <input type="hidden" name="cliente_id" value={cliente.id} />
          <div className="painel space-y-7 p-6">
            <Bloco titulo="Destinatário e dados">
              <div className="grid gap-4 sm:grid-cols-2">
                <Campo rotulo="Destinatário no exterior">
                  <input name="destinatario" defaultValue={t.destinatario} className="campo" />
                </Campo>
                <Campo rotulo="País ou países de destino" ajuda="Inclua onde estão os subcontratados.">
                  <input name="paises" defaultValue={t.paises ?? ""} className="campo" placeholder="Ex.: Estados Unidos, Irlanda" />
                </Campo>
                <Campo rotulo="Papel do destinatário">
                  <select name="papel_destinatario" defaultValue={t.papel_destinatario ?? ""} className="campo">
                    <option value="">Não definido</option>
                    <option value="operador">Operador (trata em nome do cliente)</option>
                    <option value="controlador">Controlador (decide por conta própria)</option>
                  </select>
                </Campo>
                <Campo rotulo="Cadastro de operador ou controlador">
                  <select name="fornecedor_id" defaultValue={t.fornecedor_id ?? ""} className="campo">
                    <option value="">Nenhum</option>
                    {fo.map((x) => (
                      <option key={x.id} value={x.id}>{x.nome}</option>
                    ))}
                  </select>
                </Campo>
                <Campo rotulo="Sistema">
                  <select name="sistema_id" defaultValue={t.sistema_id ?? ""} className="campo">
                    <option value="">Nenhum</option>
                    {si.map((x) => (
                      <option key={x.id} value={x.id}>{x.nome}</option>
                    ))}
                  </select>
                </Campo>
              </div>
              <div>
                <span className="legenda">Operações de tratamento</span>
                <Marcadores nome="processo_ids" opcoes={processos.map((p) => ({ valor: p.id, rotulo: p.nome }))} marcados={t.processo_ids} outros={false} />
              </div>
              <Campo rotulo="Dados pessoais transferidos">
                <textarea name="dados" defaultValue={t.dados ?? ""} rows={2} className="campo" />
              </Campo>
              <label className="flex items-center gap-2 text-[13.5px]">
                <input type="checkbox" name="dados_sensiveis" defaultChecked={t.dados_sensiveis} /> Inclui dados pessoais sensíveis
              </label>
              <Campo rotulo="Finalidade da transferência">
                <textarea name="finalidade" defaultValue={t.finalidade ?? ""} rows={2} className="campo" />
              </Campo>
            </Bloco>

            <Bloco titulo="Mecanismo de transferência (art. 33)" ajuda="Toda transferência precisa de um destes fundamentos. Para operadores no exterior, o mais comum são as cláusulas-padrão da ANPD.">
              {(["garantias", "hipoteses"] as const).map((g) => (
                <div key={g}>
                  <div className="rotulo mb-1.5">{g === "garantias" ? "Garantias oferecidas pelo controlador" : "Demais hipóteses"}</div>
                  <div className="space-y-1.5">
                    {MECANISMOS.filter((m) => m.grupo === g).map((m) => (
                      <label key={m.id} className="flex items-start gap-2 text-[13.5px]">
                        <input type="radio" name="mecanismo" value={m.id} defaultChecked={t.mecanismo === m.id} className="mt-1" />
                        <span>
                          {m.rotulo} <span className="text-tinta-3">({m.artigo})</span>
                          <span className="block text-[12.5px] text-tinta-3">{m.orientacao}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
                <Campo rotulo="Detalhes do mecanismo" ajuda="Contrato, norma que obriga, onde está o modelo de consentimento etc.">
                  <textarea name="mecanismo_detalhe" defaultValue={t.mecanismo_detalhe ?? ""} rows={2} className="campo" />
                </Campo>
                <Campo rotulo="Instrumento assinado ou aprovado em">
                  <input type="date" name="instrumento_em" defaultValue={t.instrumento_em ?? ""} className="campo" />
                </Campo>
              </div>
            </Bloco>

            <Bloco titulo="Verificação da transferência" ajuda="Boa prática para conferir se as garantias funcionam na prática (avaliação de riscos da transferência).">
              {PERGUNTAS_TRANSFERENCIA.map((q) => {
                const r = t.respostas[q.id];
                return (
                  <div key={q.id}>
                    <p className="text-[13.5px] font-medium">{q.texto}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {(["sim", "parcial", "nao"] as const).map((v) => (
                        <label key={v} className={opcao}>
                          <input type="radio" name={`resp_${q.id}`} value={v} defaultChecked={r?.resposta === v} className="sr-only" />
                          {ROTULO_RESPOSTA[v]}
                        </label>
                      ))}
                      <span className="ml-1 text-[12px] text-tinta-3">favorável: {ROTULO_RESPOSTA[q.esperada].toLowerCase()}</span>
                    </div>
                    <input name={`obs_${q.id}`} defaultValue={r?.observacao ?? ""} className="campo mt-2" placeholder="Observação" />
                  </div>
                );
              })}
            </Bloco>

            <Bloco titulo="Medidas e conclusão">
              <Campo rotulo="Medidas adicionais" ajuda="Uma por linha. Podem ser enviadas ao plano de ação.">
                <textarea name="medidas" defaultValue={t.medidas ?? ""} rows={3} className="campo" />
              </Campo>
              <Campo rotulo="Conclusão">
                <textarea name="conclusao" defaultValue={t.conclusao ?? ""} rows={3} className="campo" />
              </Campo>
              <div className="grid gap-4 sm:grid-cols-3">
                <Campo rotulo="Avaliado em">
                  <input type="date" name="avaliado_em" defaultValue={t.avaliado_em ?? ""} className="campo" />
                </Campo>
                <Campo rotulo="Avaliado por">
                  <input name="avaliado_por" defaultValue={t.avaliado_por ?? ""} className="campo" />
                </Campo>
                <Campo rotulo="Próxima revisão" ajuda="Em branco: 12 meses após a avaliação.">
                  <input type="date" name="proxima_revisao" defaultValue={t.proxima_revisao ?? ""} className="campo" />
                </Campo>
              </div>
            </Bloco>
          </div>
        </Formulario>
      </div>
    </>
  );
}
