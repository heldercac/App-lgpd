import { SelectAutomatico } from "@/componentes/envio-automatico";
import { Cabecalho, Etiqueta, Prazo, Vazio, tomRisco } from "@/componentes/ui";
import { listarAcoes } from "@/lib/dados";
import { ROTULOS, formatarDataCurta } from "@/lib/lgpd";
import type { SituacaoAcao } from "@/lib/tipos";
import { adicionarAcao, mudarSituacaoAcao } from "@/app/(app)/acoes";
import { carregarCliente } from "../carregar";

export const metadata = { title: "Plano de ação" };

const ORDEM: SituacaoAcao[] = ["em_andamento", "a_fazer", "concluida"];

export default async function Plano({ params }: PageProps<"/c/[cliente]/plano">) {
  const cliente = await carregarCliente(params);
  const acoes = await listarAcoes(cliente.id);
  const concluidas = acoes.filter((a) => a.situacao === "concluida").length;

  return (
    <>
      <Cabecalho
        titulo="Plano de ação"
        descricao={`${concluidas} de ${acoes.length} ações concluídas.`}
      />

      <form action={adicionarAcao} className="painel mb-6 grid items-end gap-3 p-3 md:grid-cols-[1fr_150px_160px_140px_110px_auto]">
        <input type="hidden" name="cliente_id" value={cliente.id} />
        <label className="block">
          <span className="legenda">Nova ação</span>
          <input name="titulo" required className="campo" placeholder="Ex.: Revisar aviso de privacidade do site" />
        </label>
        <label className="block">
          <span className="legenda">Área</span>
          <input name="area" className="campo" />
        </label>
        <label className="block">
          <span className="legenda">Responsável</span>
          <input name="responsavel" className="campo" />
        </label>
        <label className="block">
          <span className="legenda">Prazo</span>
          <input name="prazo" type="date" className="campo" />
        </label>
        <label className="block">
          <span className="legenda">Prioridade</span>
          <select name="prioridade" defaultValue="media" className="campo">
            <option value="alta">Alta</option>
            <option value="media">Média</option>
            <option value="baixa">Baixa</option>
          </select>
        </label>
        <button className="botao">Adicionar</button>
      </form>

      {acoes.length === 0 ? (
        <div className="painel"><Vazio>Nenhuma ação cadastrada.</Vazio></div>
      ) : (
        ORDEM.map((situacao) => {
          const grupo = acoes.filter((a) => a.situacao === situacao);
          if (grupo.length === 0) return null;
          return (
            <section key={situacao} className="mb-6">
              <h2 className="mb-2 text-[13px] font-medium text-tinta-2">
                {ROTULOS.situacaoAcao[situacao]} <span className="text-tinta-3">· {grupo.length}</span>
              </h2>
              <div className="painel overflow-hidden">
                <table className="tabela">
                  <tbody>
                    {grupo.map((a) => (
                      <tr key={a.id} className={situacao === "concluida" ? "text-tinta-3" : ""}>
                        <td>
                          <span className={situacao === "concluida" ? "line-through decoration-tinta-3/50" : ""}>{a.titulo}</span>
                          <div className="text-[12px] text-tinta-3">
                            {[a.area, a.responsavel].filter(Boolean).join(" · ") || "Sem responsável"}
                          </div>
                        </td>
                        <td className="w-[80px]"><Etiqueta tom={situacao === "concluida" ? "neutro" : tomRisco(a.prioridade)}>{ROTULOS.gravidade[a.prioridade]}</Etiqueta></td>
                        <td className="w-[80px] text-tinta-2">{formatarDataCurta(a.prazo)}</td>
                        <td className="w-[130px] text-right"><Prazo data={a.prazo} encerrado={situacao === "concluida"} /></td>
                        <td className="w-[150px]">
                          <form action={mudarSituacaoAcao}>
                            <input type="hidden" name="id" value={a.id} />
                            <SelectAutomatico name="situacao" defaultValue={a.situacao} className="campo h-7 py-0 text-[12.5px]">
                              {Object.entries(ROTULOS.situacaoAcao).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
                            </SelectAutomatico>
                          </form>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })
      )}
    </>
  );
}
