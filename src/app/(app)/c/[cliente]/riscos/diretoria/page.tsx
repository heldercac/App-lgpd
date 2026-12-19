import { Imprimir } from "@/componentes/botoes-cliente";
import { Pontuacao } from "@/componentes/inventario";
import { Cabecalho } from "@/componentes/ui";
import { formatarData } from "@/lib/lgpd";
import { ROTULO_ORIGEM, SITUACOES, resumoRiscos, rotuloResposta, type ItemRisco } from "@/lib/riscos";
import { carregarCliente } from "../../carregar";
import { carregarRiscos } from "../dados";
import { MatrizRiscos } from "../matriz";

export const metadata = { title: "Relatório de riscos à diretoria" };

function Tabela({ itens, decisao }: { itens: ItemRisco[]; decisao?: boolean }) {
  return (
    <table className="mb-6 w-full border-collapse text-[12.5px]">
      <thead>
        <tr className="border-b border-tinta text-left">
          <th className="py-1.5 pr-2 font-semibold">Risco</th>
          <th className="py-1.5 pr-2 font-semibold">Inerente</th>
          <th className="py-1.5 pr-2 font-semibold">Tratamento</th>
          <th className="py-1.5 pr-2 font-semibold">Residual</th>
          {decisao && <th className="w-[170px] py-1.5 font-semibold">Decisão</th>}
        </tr>
      </thead>
      <tbody>
        {itens.map((i) => (
          <tr key={i.chave} className="break-inside-avoid border-b border-linha align-top">
            <td className="py-2 pr-2">
              <div className="font-medium">{i.titulo}</div>
              <div className="text-tinta-3">{ROTULO_ORIGEM[i.origem]}{i.area && ` · ${i.area}`}</div>
              {i.descricao && <div className="text-tinta-2">{i.descricao}</div>}
            </td>
            <td className="py-2 pr-2"><Pontuacao impacto={i.impacto} probabilidade={i.probabilidade} /></td>
            <td className="py-2 pr-2">
              {rotuloResposta(i.resposta) && <div className="font-medium">{rotuloResposta(i.resposta)}</div>}
              <div className="text-tinta-2">{i.acao ?? "—"}</div>
              {i.tratamento?.justificativa && <div className="text-tinta-3">{i.tratamento.justificativa}</div>}
            </td>
            <td className="py-2 pr-2"><Pontuacao impacto={i.residualImpacto} probabilidade={i.residualProbabilidade} /></td>
            {decisao && <td className="py-2 text-tinta-3">( ) Aceito&nbsp;&nbsp;( ) Recusado<br />Rubrica: __________</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** "1 está", "2 estão", "Nenhum está" */
const pl = (n: number, um: string, varios: string) => (n === 0 ? `nenhum ${um}` : `${n} ${n === 1 ? um : varios}`);
const maiuscula = (s: string) => s[0].toUpperCase() + s.slice(1);

export default async function RelatorioDiretoria({ params }: PageProps<"/c/[cliente]/riscos/diretoria">) {
  const cliente = await carregarCliente(params);
  const itens = await carregarRiscos(cliente.id);
  const r = resumoRiscos(itens);
  const aguardando = itens.filter((i) => i.situacao === "aguardando_diretoria" || i.situacao === "rejeitado");
  const semTratamento = itens.filter((i) => i.situacao === "sem_tratamento");
  const aceitos = itens.filter((i) => i.situacao === "aceito");

  return (
    <>
      <div className="print:hidden">
        <Cabecalho
          titulo="Relatório de riscos à diretoria"
          descricao="Para apresentar na reunião: riscos que dependem de decisão, riscos sem tratamento e riscos já aceitos."
          voltar={{ href: `/c/${cliente.id}/riscos`, rotulo: "Mapa de riscos" }}
          acoes={<Imprimir />}
        />
      </div>
      <article className="painel mx-auto max-w-4xl px-10 py-10 print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <h1 className="text-[17px] font-semibold">Riscos à privacidade – relatório à diretoria</h1>
        <p className="mb-6 text-[13px] text-tinta-2">
          {cliente.razao_social} · {formatarData(new Date())}
        </p>

        <p className="mb-5 text-[13.5px] leading-relaxed">
          Foram analisados {r.total} riscos: {r.altos} com risco inerente alto e {r.medios} com médio.{" "}
          {maiuscula(pl(r.semTratamento, "está sem tratamento", "estão sem tratamento"))}, {pl(r.aguardando, "depende de decisão da diretoria", "dependem de decisão da diretoria")} e{" "}
          {pl(r.vencidas, "tem ação com prazo vencido", "têm ação com prazo vencido")}. Pela regra do programa, risco
          residual acima de baixo só pode ser aceito pela diretoria.
        </p>

        <div className="mb-8 grid gap-8 sm:grid-cols-2 print:grid-cols-2">
          <div>
            <div className="mb-1 text-[12px] font-semibold">Risco inerente</div>
            <MatrizRiscos itens={itens} residual={false} hrefCelula={() => "#"} />
          </div>
          <div>
            <div className="mb-1 text-[12px] font-semibold">Risco residual</div>
            <MatrizRiscos itens={itens} residual hrefCelula={() => "#"} />
          </div>
        </div>

        <h2 className="mb-2 text-[14px] font-semibold">1. Riscos que dependem de decisão ({aguardando.length})</h2>
        {aguardando.length ? <Tabela itens={aguardando} decisao /> : <p className="mb-6 text-[13px] text-tinta-3">Nenhum.</p>}

        <h2 className="mb-2 text-[14px] font-semibold">2. Riscos sem tratamento ({semTratamento.length})</h2>
        {semTratamento.length ? <Tabela itens={semTratamento} /> : <p className="mb-6 text-[13px] text-tinta-3">Nenhum.</p>}

        <h2 className="mb-2 text-[14px] font-semibold">3. Riscos residuais já aceitos ({aceitos.length})</h2>
        {aceitos.length ? <Tabela itens={aceitos} /> : <p className="mb-6 text-[13px] text-tinta-3">Nenhum.</p>}

        <p className="mt-6 text-[12px] text-tinta-3">
          Situações: {Object.values(SITUACOES).map((s) => s.rotulo).join(", ")}. Escala 5 × 5: até 6 baixo, 7 a 14 médio, 15 ou mais alto.
        </p>
        <div className="mt-14 grid grid-cols-2 gap-10 text-center text-[13px]">
          <div className="border-t border-tinta pt-2">Diretoria</div>
          <div className="border-t border-tinta pt-2">Encarregado{cliente.encarregado_nome ? ` – ${cliente.encarregado_nome}` : ""}</div>
        </div>
      </article>
    </>
  );
}
