import Link from "next/link";
import { Plus } from "lucide-react";
import { criarTransferencia } from "@/app/(app)/acoes-transferencia";
import { Cabecalho, Etiqueta, Prazo, Secao, Vazio } from "@/componentes/ui";
import { listarProcessos } from "@/lib/dados";
import { compartilhamentos, sistemas, transferencias } from "@/lib/dados/inventario";
import { SITUACOES_TRANSFERENCIA, indicios, indiciosSemRegistro, mecanismo, situacaoTransferencia } from "@/lib/transferencia";
import { carregarCliente } from "../carregar";

export const metadata = { title: "Transferência internacional" };

const ROTULO_ORIGEM = { processo: "Operação", sistema: "Sistema", compartilhamento: "Uso compartilhado" } as const;

export default async function Transferencias({ params }: PageProps<"/c/[cliente]/transferencias">) {
  const cliente = await carregarCliente(params);
  const [lista, processos, sis, comp] = await Promise.all([transferencias.listar(cliente.id), listarProcessos(cliente.id), sistemas.listar(cliente.id), compartilhamentos.listar(cliente.id)]);
  const base = `/c/${cliente.id}/transferencias`;
  const nomes = new Map(processos.map((p) => [p.id, p.nome]));
  const pendentes = indiciosSemRegistro(indicios(processos, sis, comp), lista);
  const semMecanismo = lista.filter((t) => situacaoTransferencia(t) === "sem_mecanismo").length;

  return (
    <>
      <Cabecalho
        titulo="Transferência internacional"
        descricao={`Envio de dados pessoais para outro país, com o mecanismo do art. 33 que a autoriza e a verificação das garantias (arts. 33 a 36; Res. CD/ANPD nº 19/2024).${pendentes.length ? ` ${pendentes.length} ${pendentes.length === 1 ? "indício" : "indícios"} no registro sem transferência cadastrada.` : ""}${semMecanismo ? ` ${semMecanismo} sem mecanismo definido.` : ""}`}
        acoes={
          <form action={criarTransferencia}>
            <input type="hidden" name="cliente_id" value={cliente.id} />
            <button className="botao">
              <Plus size={15} /> Nova transferência
            </button>
          </form>
        }
      />

      <Secao titulo="Transferências cadastradas">
        <div className="painel overflow-x-auto">
          {lista.length === 0 ? (
            <Vazio>Nenhuma transferência internacional cadastrada.</Vazio>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th>Destinatário</th>
                  <th>País</th>
                  <th>Operações</th>
                  <th>Mecanismo (art. 33)</th>
                  <th>Situação</th>
                  <th>Próxima revisão</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((t) => {
                  const s = situacaoTransferencia(t);
                  const m = mecanismo(t.mecanismo);
                  return (
                    <tr key={t.id}>
                      <td className="max-w-[240px]">
                        <Link href={`${base}/${t.id}`} className="font-medium hover:underline">{t.destinatario}</Link>
                        {t.dados_sensiveis && <div className="mt-0.5"><Etiqueta tom="perigo">Sensível</Etiqueta></div>}
                      </td>
                      <td>{t.paises ?? <span className="text-tinta-3">—</span>}</td>
                      <td className="max-w-[220px] text-tinta-2">{t.processo_ids.map((id) => nomes.get(id) ?? "Operação excluída").join("; ") || "—"}</td>
                      <td className="max-w-[240px] text-[13px]">{m ? m.rotulo : <span className="text-tinta-3">—</span>}</td>
                      <td><Etiqueta tom={SITUACOES_TRANSFERENCIA[s].tom}>{SITUACOES_TRANSFERENCIA[s].rotulo}</Etiqueta></td>
                      <td>{t.proxima_revisao ? <Prazo data={t.proxima_revisao} /> : <span className="text-tinta-3">—</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Secao>

      <Secao titulo="Indícios no registro das operações">
        <p className="mb-3 max-w-4xl text-[13px] text-tinta-2">
          Operações marcadas com transferência internacional, sistemas com dados armazenados fora do Brasil e uso compartilhado com destino no
          exterior que ainda não têm transferência cadastrada. Serviço em nuvem com servidor no exterior também é transferência.
        </p>
        <div className="painel overflow-x-auto">
          {pendentes.length === 0 ? (
            <Vazio>Todos os indícios do registro já têm transferência cadastrada.</Vazio>
          ) : (
            <table className="tabela">
              <tbody>
                {pendentes.map((i) => (
                  <tr key={i.chave}>
                    <td className="w-[150px] text-tinta-3">{ROTULO_ORIGEM[i.origem]}</td>
                    <td>
                      <div>{i.titulo}</div>
                      <div className="text-[12px] text-tinta-3">{i.detalhe}</div>
                    </td>
                    <td className="text-right">
                      <form action={criarTransferencia}>
                        <input type="hidden" name="cliente_id" value={cliente.id} />
                        {i.origem === "processo" && <input type="hidden" name="processo_id" value={i.processo_id!} />}
                        {i.origem === "sistema" && <input type="hidden" name="sistema_id" value={i.sistema_id!} />}
                        {i.origem === "compartilhamento" && <input type="hidden" name="compartilhamento_id" value={i.chave.replace("compartilhamento-", "")} />}
                        <button className="botao-secundario">Cadastrar transferência</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Secao>
    </>
  );
}
