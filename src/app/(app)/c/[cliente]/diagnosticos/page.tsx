import Link from "next/link";
import { Cabecalho, Etiqueta, Vazio } from "@/componentes/ui";
import { listarAvaliacoes } from "@/lib/dados";
import { formatarData } from "@/lib/lgpd";
import { MODELOS, calcularResultado, faixaMaturidade, obterModelo } from "@/lib/questionarios/modelos";
import { novaAvaliacao } from "@/app/(app)/acoes-questionarios";
import { carregarCliente } from "../carregar";

export const metadata = { title: "Diagnósticos" };

export default async function Diagnosticos({ params }: PageProps<"/c/[cliente]/diagnosticos">) {
  const cliente = await carregarCliente(params);
  const avaliacoes = (await listarAvaliacoes(cliente.id)).filter((a) => !a.fornecedor_id);

  return (
    <>
      <Cabecalho
        titulo="Diagnósticos"
        descricao="Questionários de maturidade. Responda junto com o cliente ou envie o link para ele preencher sozinho. As lacunas viram ações no plano."
      />

      <form action={novaAvaliacao} className="painel mb-6 grid items-end gap-3 p-3 md:grid-cols-[200px_1fr_180px_200px_auto]">
        <input type="hidden" name="cliente_id" value={cliente.id} />
        <label className="block">
          <span className="legenda">Questionário</span>
          <select name="modelo" className="campo">
            {MODELOS.filter((m) => !m.deOperador).map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="legenda">Título</span>
          <input name="titulo" className="campo" placeholder={`Ex.: Diagnóstico ${new Date().getFullYear()}`} />
        </label>
        <label className="block">
          <span className="legenda">Quem vai responder</span>
          <input name="respondente_nome" defaultValue={cliente.encarregado_nome ?? ""} className="campo" />
        </label>
        <label className="block">
          <span className="legenda">E-mail</span>
          <input name="respondente_email" type="email" defaultValue={cliente.encarregado_email ?? ""} className="campo" />
        </label>
        <button className="botao">Criar</button>
      </form>

      <div className="painel overflow-hidden">
        {avaliacoes.length === 0 ? (
          <Vazio>Nenhum diagnóstico ainda. O primeiro costuma ser feito na reunião de abertura do projeto.</Vazio>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th>Diagnóstico</th>
                <th>Respondente</th>
                <th>Criado</th>
                <th>Andamento</th>
                <th className="text-right">Maturidade</th>
              </tr>
            </thead>
            <tbody>
              {avaliacoes.map((a) => {
                const modelo = obterModelo(a.modelo);
                const r = modelo ? calcularResultado(modelo, a.respostas) : null;
                const faixa = faixaMaturidade(r?.geral ?? null);
                return (
                  <tr key={a.id}>
                    <td>
                      <Link href={`/c/${cliente.id}/diagnosticos/${a.id}`} className="font-medium hover:underline">{a.titulo}</Link>
                      <div className="text-[12px] text-tinta-3">{modelo?.nome}</div>
                    </td>
                    <td className="text-tinta-2">{a.respondente_nome ?? "—"}</td>
                    <td className="text-tinta-2">{formatarData(a.criado_em)}</td>
                    <td>
                      {a.situacao === "respondida" ? (
                        <span className="text-tinta-2">Concluído em {formatarData(a.respondida_em)}</span>
                      ) : (
                        <span className="text-alerta">{r?.respondidas ?? 0} de {r?.total} respondidas</span>
                      )}
                    </td>
                    <td className="text-right">
                      {a.situacao === "respondida" && r ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="font-semibold">{r.geral}%</span>
                          <Etiqueta tom={faixa.tom}>{faixa.rotulo}</Etiqueta>
                        </span>
                      ) : (
                        <span className="text-tinta-3">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
