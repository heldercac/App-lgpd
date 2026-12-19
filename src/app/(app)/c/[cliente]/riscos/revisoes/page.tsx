import Link from "next/link";
import { Plus } from "lucide-react";
import { Cabecalho, Etiqueta, Prazo, Vazio } from "@/componentes/ui";
import { revisoesRiscos } from "@/lib/dados/inventario";
import { formatarData } from "@/lib/lgpd";
import { diaDe } from "@/lib/relatorio-mensal";
import { MESES_ENTRE_REVISOES, retratar } from "@/lib/revisao-riscos";
import type { RevisaoRiscos } from "@/lib/tipos";
import { carregarCliente } from "../../carregar";
import { carregarRiscos } from "../dados";

export const metadata = { title: "Revisões do mapa de riscos" };

const LINHAS: { campo: keyof RevisaoRiscos["resumo"]; rotulo: string }[] = [
  { campo: "total", rotulo: "Riscos analisados" },
  { campo: "altos", rotulo: "Inerentes altos" },
  { campo: "medios", rotulo: "Inerentes médios" },
  { campo: "semTratamento", rotulo: "Sem tratamento" },
  { campo: "aguardando", rotulo: "Aguardando diretoria" },
  { campo: "residualAcimaDeBaixo", rotulo: "Residual acima de baixo" },
  { campo: "vencidas", rotulo: "Ações vencidas" },
];

const data = (d: string) => formatarData(`${d}T12:00:00`);

export default async function Revisoes({ params }: PageProps<"/c/[cliente]/riscos/revisoes">) {
  const cliente = await carregarCliente(params);
  const [revisoes, itens] = await Promise.all([revisoesRiscos.listar(cliente.id), carregarRiscos(cliente.id)]);
  const ordem = [...revisoes].sort((a, b) => b.realizada_em.localeCompare(a.realizada_em));
  const ultima = ordem[0] ?? null;
  const hoje = diaDe(new Date());
  const atual = retratar(itens).resumo;
  const colunas = [...ordem].reverse().slice(-5);
  const base = `/c/${cliente.id}/riscos`;

  return (
    <>
      <Cabecalho
        titulo="Revisões do mapa de riscos"
        descricao={`Registro das reuniões periódicas de revisão dos riscos (a cada ${MESES_ENTRE_REVISOES} meses, com propostas em até 30 dias), que mostram à ANPD e à diretoria que o mapa é acompanhado (art. 50, § 2º, I, d e h).`}
        voltar={{ href: base, rotulo: "Mapa de riscos" }}
        acoes={
          <Link href={`${base}/revisoes/nova`} className="botao">
            <Plus size={15} /> Registrar revisão
          </Link>
        }
      />

      <div className="painel mb-6 flex flex-wrap items-center gap-x-10 gap-y-2 px-5 py-4 text-[13.5px]">
        <div>
          <div className="rotulo">Última revisão</div>
          <div>{ultima ? data(ultima.realizada_em) : "Nenhuma registrada"}</div>
        </div>
        <div>
          <div className="rotulo">Próxima revisão</div>
          <div>
            {ultima ? (
              <>
                {data(ultima.proxima_em)} · <Prazo data={`${ultima.proxima_em}T12:00:00`} />
              </>
            ) : itens.length ? (
              <span className="text-alerta">registre a primeira revisão</span>
            ) : (
              "—"
            )}
          </div>
        </div>
        {ultima && ultima.proxima_em < hoje && <Etiqueta tom="perigo">Revisão vencida</Etiqueta>}
      </div>

      {ordem.length === 0 ? (
        <div className="painel">
          <Vazio>Nenhuma revisão registrada. Registre a primeira para guardar o retrato atual do mapa e acompanhar a evolução.</Vazio>
        </div>
      ) : (
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <section>
            <h2 className="mb-2 text-[15px] font-semibold">Evolução</h2>
            <div className="painel overflow-x-auto">
              <table className="tabela">
                <thead>
                  <tr>
                    <th></th>
                    {colunas.map((r) => <th key={r.id} className="text-right">{data(r.realizada_em).slice(0, 5)}/{r.realizada_em.slice(2, 4)}</th>)}
                    <th className="text-right">Hoje</th>
                  </tr>
                </thead>
                <tbody>
                  {LINHAS.map((l) => (
                    <tr key={l.campo}>
                      <td className="text-tinta-2">{l.rotulo}</td>
                      {colunas.map((r) => <td key={r.id} className="text-right font-mono">{r.resumo[l.campo] ?? "—"}</td>)}
                      <td className="text-right font-mono font-semibold">{atual[l.campo]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="mb-2 text-[15px] font-semibold">Revisões registradas</h2>
            <div className="painel divide-y divide-linha">
              {ordem.map((r) => (
                <Link key={r.id} href={`${base}/revisoes/${r.id}`} className="block px-4 py-3 hover:bg-lateral/50">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{data(r.realizada_em)}</span>
                    {r.apresentada_diretoria_em ? <Etiqueta tom="ok">Apresentada à diretoria</Etiqueta> : <Etiqueta tom="alerta">Não apresentada à diretoria</Etiqueta>}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[13px] text-tinta-2">{r.conclusoes}</p>
                  <p className="mt-0.5 text-[12px] text-tinta-3">
                    {r.resumo.total} riscos · {r.resumo.altos} altos · {r.acao_ids.length} {r.acao_ids.length === 1 ? "ação enviada" : "ações enviadas"} ao plano
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
