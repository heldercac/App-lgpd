import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, Pencil, Send } from "lucide-react";
import { Pontuacao } from "@/componentes/inventario";
import { Cabecalho, Etiqueta, Prazo, Secao, Vazio, tomRisco } from "@/componentes/ui";
import { listarAvaliacoes, listarProcessos } from "@/lib/dados";
import { fornecedores } from "@/lib/dados/inventario";
import { formatarData } from "@/lib/lgpd";
import { situacaoOperador, verificacoesDoOperador } from "@/lib/operadores";
import { avaliarOperador, registrarAditivo } from "@/app/(app)/acoes-inventario";
import { carregarCliente } from "../../../carregar";
import { FormFornecedor } from "../../formularios";

export const metadata = { title: "Operador" };

const semAcento = (s: string | null) => (s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function Celula({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className="border-l border-linha px-5 py-1 first:border-l-0 first:pl-0">
      <div className="rotulo mb-1.5">{rotulo}</div>
      <div className="text-[13.5px]">{children}</div>
    </div>
  );
}

function Dado({ rotulo, valor }: { rotulo: string; valor: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[170px_1fr] gap-3 border-b border-linha py-2 text-[13.5px] last:border-b-0">
      <dt className="text-tinta-3">{rotulo}</dt>
      <dd>{valor || <span className="text-tinta-3">—</span>}</dd>
    </div>
  );
}

export default async function Operador({ params }: PageProps<"/c/[cliente]/inventario/fornecedores/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const base = `/c/${cliente.id}/inventario/fornecedores`;

  if (id === "novo") {
    return (
      <>
        <Cabecalho titulo="Novo operador" descricao={cliente.nome} voltar={{ href: base, rotulo: "Operadores" }} />
        <div className="max-w-3xl">
          <FormFornecedor clienteId={cliente.id} />
        </div>
      </>
    );
  }

  const f = await fornecedores.obter(id);
  if (!f || f.cliente_id !== cliente.id) notFound();
  const [avaliacoes, processos] = await Promise.all([listarAvaliacoes(cliente.id), listarProcessos(cliente.id)]);
  const situacao = situacaoOperador(f, avaliacoes);
  const verificacoes = verificacoesDoOperador(f, avaliacoes);
  const operacoes = processos.filter((p) => p.fornecedor_ids?.includes(f.id));
  const tratamSensivel = operacoes.some((p) => p.dados_sensiveis);

  return (
    <>
      <Cabecalho
        titulo={f.nome}
        descricao={[f.razao_social, f.cnpj && `CNPJ ${f.cnpj}`, f.contrato && `contrato ${f.contrato}`].filter(Boolean).join(" · ") || "Operador"}
        voltar={{ href: base, rotulo: "Operadores" }}
        acoes={
          <Link href={`${base}/${f.id}/editar`} className="botao-secundario">
            <Pencil size={14} /> Editar cadastro
          </Link>
        }
      />

      <div className="mb-8 flex flex-wrap gap-y-4">
        <Celula rotulo="Criticidade">
          {f.criticidade ? <Etiqueta tom={tomRisco(semAcento(f.criticidade))}>{f.criticidade}</Etiqueta> : <span className="text-tinta-3">Não avaliada</span>}
        </Celula>
        <Celula rotulo="Risco">
          <Pontuacao impacto={f.impacto} probabilidade={f.probabilidade} />
        </Celula>
        <Celula rotulo="Última verificação">
          {situacao.ultima ? (
            <span className="inline-flex items-center gap-2">
              <Etiqueta tom={situacao.ultima.tom}>{situacao.ultima.resultado}</Etiqueta>
              <span className="text-tinta-2">{formatarData(situacao.ultima.data)}</span>
            </span>
          ) : (
            <span className="text-alerta">Nunca verificado</span>
          )}
        </Celula>
        <Celula rotulo="Próxima verificação">
          <Prazo data={situacao.proxima} />
          <div className="text-[12px] text-tinta-3">a cada {situacao.meses} meses</div>
        </Celula>
        <Celula rotulo="Aditivo de proteção de dados">
          {situacao.aditivo === "assinado" ? (
            <Etiqueta tom="ok">Assinado em {formatarData(f.aditivo_assinado_em!)}</Etiqueta>
          ) : situacao.aditivo === "enviado" ? (
            <Etiqueta tom="alerta">Enviado em {formatarData(f.aditivo_enviado_em!)}</Etiqueta>
          ) : (
            <Etiqueta tom="perigo">Pendente</Etiqueta>
          )}
        </Celula>
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <Secao
            titulo="Verificação das garantias (art. 39)"
            acao={
              situacao.emAndamento ? (
                <Link href={`/c/${cliente.id}/diagnosticos/${situacao.emAndamento.id}`} className="botao-secundario">
                  Abrir avaliação enviada
                </Link>
              ) : (
                <form action={avaliarOperador}>
                  <input type="hidden" name="id" value={f.id} />
                  <input type="hidden" name="cliente_id" value={cliente.id} />
                  <button className="botao">
                    <Send size={14} /> Nova avaliação
                  </button>
                </form>
              )
            }
          >
            <p className="mb-3 text-[13px] text-tinta-2">
              A avaliação gera um link para o operador responder sem login. Também pode ser preenchida pela consultoria com base nos
              documentos que ele enviar. Reprovado volta a ser avaliado em 90 dias.
            </p>
            {situacao.emAndamento && (
              <p className="mb-3 rounded-md border border-alerta/25 bg-alerta-fundo px-3 py-2 text-[13px] text-alerta">
                Avaliação enviada em {formatarData(situacao.emAndamento.criado_em)}, aguardando resposta
                {situacao.emAndamento.respondente_nome ? ` de ${situacao.emAndamento.respondente_nome}` : ""}.
              </p>
            )}
            <div className="painel overflow-hidden">
              {verificacoes.length === 0 ? (
                <Vazio>Nenhuma verificação registrada.</Vazio>
              ) : (
                <table className="tabela">
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Forma</th>
                      <th>Resultado</th>
                      <th className="text-right">Nota</th>
                    </tr>
                  </thead>
                  <tbody>
                    {verificacoes.map((v, i) => (
                      <tr key={i}>
                        <td className="whitespace-nowrap">{formatarData(v.data)}</td>
                        <td>
                          {v.avaliacaoId ? (
                            <Link href={`/c/${cliente.id}/diagnosticos/${v.avaliacaoId}`} className="hover:underline">
                              Questionário
                            </Link>
                          ) : (
                            <span className="text-tinta-2">{f.qualificacao_tipo ?? "Registro manual"}</span>
                          )}
                        </td>
                        <td><Etiqueta tom={v.tom}>{v.resultado}</Etiqueta></td>
                        <td className="text-right font-mono text-tinta-2">{v.nota != null ? `${v.nota}%` : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </Secao>

          <Secao titulo="Operações de tratamento em que atua">
            <div className="painel overflow-hidden">
              {operacoes.length === 0 ? (
                <Vazio>Este operador ainda não foi ligado a nenhuma operação de tratamento.</Vazio>
              ) : (
                <table className="tabela">
                  <tbody>
                    {operacoes.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <Link href={`/c/${cliente.id}/inventario/${p.id}`} className="hover:underline">{p.nome}</Link>
                          <div className="text-[12px] text-tinta-3">{p.area}</div>
                        </td>
                        <td className="text-right">{p.dados_sensiveis && <Etiqueta tom="perigo">Sensível</Etiqueta>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </Secao>
        </div>

        <div>
          <Secao titulo="Aditivo de proteção de dados">
            <div className="painel space-y-4 p-4">
              <p className="text-[13px] text-tinta-2">
                Cláusulas que o contrato com o operador precisa ter (arts. 39, 42, 46 e 48).
                {tratamSensivel && " Este operador trata dado pessoal sensível: priorize a assinatura."}
              </p>
              <Link href={`${base}/${f.id}/aditivo`} className="botao-secundario w-full justify-center">
                <FileText size={14} /> Gerar minuta do aditivo
              </Link>
              <form action={registrarAditivo} className="space-y-3 border-t border-linha pt-4">
                <input type="hidden" name="id" value={f.id} />
                <input type="hidden" name="cliente_id" value={cliente.id} />
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="legenda">Enviado em</span>
                    <input type="date" name="aditivo_enviado_em" defaultValue={f.aditivo_enviado_em ?? ""} className="campo" />
                  </label>
                  <label className="block">
                    <span className="legenda">Assinado em</span>
                    <input type="date" name="aditivo_assinado_em" defaultValue={f.aditivo_assinado_em ?? ""} className="campo" />
                  </label>
                </div>
                <button className="botao-secundario">Salvar datas</button>
              </form>
            </div>
          </Secao>

          <Secao titulo="Contrato">
            <dl className="painel px-4 py-1">
              <Dado rotulo="Objeto" valor={f.objeto} />
              <Dado rotulo="Área contratante" valor={f.area} />
              <Dado rotulo="Início" valor={f.inicio && formatarData(f.inicio)} />
              <Dado rotulo="Vigência" valor={f.vigencia} />
              <Dado rotulo="Renovação" valor={f.renovacao} />
              <Dado rotulo="Dados tratados" valor={f.tipos_dados} />
              <Dado rotulo="Encarregado" valor={[f.encarregado_nome, f.encarregado_email].filter(Boolean).join(" · ")} />
            </dl>
          </Secao>
        </div>
      </div>
    </>
  );
}
