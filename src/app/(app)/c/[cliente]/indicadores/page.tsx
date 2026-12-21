import Link from "next/link";
import { Download } from "lucide-react";
import { Cabecalho, Indicador, Vazio } from "@/componentes/ui";
import { percentual, type Distribuicao, type TomBarra } from "@/lib/indicadores";
import { carregarCliente } from "../carregar";
import { carregarPainel } from "./dados";

export const metadata = { title: "Indicadores" };

const COR: Record<TomBarra | "padrao", string> = {
  padrao: "bg-marca",
  neutro: "bg-tinta-3",
  perigo: "bg-perigo",
  alerta: "bg-alerta",
  ok: "bg-ok",
  info: "bg-info",
};

function Cartao({ d, base }: { d: Distribuicao; base: string }) {
  const maior = Math.max(1, ...d.linhas.map((l) => l.qtd));
  const href = (filtro?: Record<string, string>) => (d.lista && filtro ? `${base}/${d.lista}?${new URLSearchParams(filtro)}` : d.lista ? `${base}/${d.lista}` : null);
  return (
    <section className="painel flex flex-col px-5 py-4">
      <header className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="text-[14px] font-semibold">{d.titulo}</h3>
        <span className="whitespace-nowrap text-[12px] text-tinta-3">
          {d.total} {d.unidade}
        </span>
      </header>
      {d.linhas.length === 0 ? (
        <p className="py-4 text-[13px] text-tinta-3">Nada registrado ainda.</p>
      ) : (
        <ul className="space-y-2">
          {d.linhas.map((l) => {
            const destino = href(l.filtro);
            const rotulo = (
              <>
                {l.rotulo}
                {l.detalhe && <span className="ml-1.5 text-[11.5px] text-tinta-3">{l.detalhe}</span>}
              </>
            );
            return (
              <li key={l.rotulo} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-[13px]">
                <span className="min-w-0 truncate" title={l.rotulo}>
                  {destino && l.filtro ? (
                    <Link href={destino} className="hover:underline">
                      {rotulo}
                    </Link>
                  ) : (
                    rotulo
                  )}
                </span>
                <span className="text-right font-mono text-[12.5px] text-tinta-2">
                  {l.qtd}
                  <span className="ml-2 inline-block w-9 text-tinta-3">{percentual(l.qtd, d.total)}%</span>
                </span>
                <div className="col-span-2 h-1.5 rounded-full bg-lateral">
                  <div className={`h-1.5 rounded-full ${COR[l.tom ?? "padrao"]}`} style={{ width: `${Math.max(2, (l.qtd / maior) * 100)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {(d.nota || (d.lista && !d.linhas.some((l) => l.filtro))) && (
        <footer className="mt-auto pt-3 text-[12px] text-tinta-3">
          {d.nota}
          {d.lista && !d.linhas.some((l) => l.filtro) && d.linhas.length > 0 && (
            <>
              {d.nota && " "}
              <Link href={`${base}/${d.lista}`} className="underline">
                Ver a lista
              </Link>
            </>
          )}
        </footer>
      )}
    </section>
  );
}

export default async function Indicadores({ params }: PageProps<"/c/[cliente]/indicadores">) {
  const cliente = await carregarCliente(params);
  const painel = await carregarPainel(cliente.id);
  const base = `/c/${cliente.id}`;
  const vazio = painel.grupos.every((g) => g.distribuicoes.every((d) => d.total === 0));

  return (
    <>
      <Cabecalho
        titulo="Indicadores"
        descricao="Números do programa de privacidade, calculados a partir dos registros do cliente, para acompanhar o andamento e apoiar o relatório do encarregado (art. 50, § 2º, I, h)."
        acoes={
          <a href={`${base}/indicadores/xlsx`} className="botao-secundario">
            <Download size={14} /> Excel
          </a>
        }
      />

      {vazio ? (
        <div className="painel">
          <Vazio>
            Ainda não há registros para calcular os indicadores. Comece pelo{" "}
            <Link href={`${base}/inventario`} className="link">
              registro das operações
            </Link>
            .
          </Vazio>
        </div>
      ) : (
        <>
          <div className="mb-8 flex flex-wrap gap-y-4">
            {painel.numeros.map((n) => (
              <Indicador key={n.rotulo} valor={n.valor} rotulo={n.rotulo} tom={n.tom} href={n.href ? `${base}/${n.href}` : undefined} />
            ))}
          </div>

          {painel.areas.length > 0 && (
            <div className="mb-10">
              <div className="mb-3">
                <h2 className="text-[15px] font-semibold">Resumo por área</h2>
                <p className="text-[13px] text-tinta-2">Operações de tratamento de cada área, com os pontos que pedem atenção.</p>
              </div>
              <div className="painel overflow-x-auto">
                <table className="tabela">
                  <thead>
                    <tr>
                      <th>Área</th>
                      <th className="text-right">Operações</th>
                      <th className="text-right">Com dado sensível</th>
                      <th className="text-right">Risco alto</th>
                      <th className="text-right">Sem prazo de conservação</th>
                      <th>Titulares</th>
                    </tr>
                  </thead>
                  <tbody>
                    {painel.areas.map((a) => {
                      const q = (extra: Record<string, string> = {}) => `${base}/inventario?${new URLSearchParams({ area: a.area, ...extra })}`;
                      const num = (v: number, extra: Record<string, string>, cor: string) =>
                        v ? (
                          <Link href={q(extra)} className={`${cor} hover:underline`}>
                            {v}
                          </Link>
                        ) : (
                          <span className="text-tinta-3">0</span>
                        );
                      return (
                        <tr key={a.area}>
                          <td>
                            <Link href={q()} className="font-medium hover:underline">
                              {a.area}
                            </Link>
                            <div className="line-clamp-1 max-w-[360px] text-[12px] text-tinta-3" title={a.nomes.join("; ")}>
                              {a.nomes.join("; ")}
                            </div>
                          </td>
                          <td className="text-right font-mono">{a.operacoes}</td>
                          <td className="text-right font-mono">{num(a.sensiveis, { natureza: "sensivel" }, "text-alerta")}</td>
                          <td className="text-right font-mono">{num(a.riscoAlto, { risco: "alto" }, "text-perigo")}</td>
                          <td className="text-right font-mono">{num(a.semConservacao, { conservacao: "pendente" }, "text-alerta")}</td>
                          <td className="max-w-[260px] text-[12.5px] text-tinta-2">{a.titulares.join(", ") || "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {painel.grupos.map((g) => (
            <div key={g.id} className="mb-10">
              <div className="mb-3">
                <h2 className="text-[15px] font-semibold">{g.titulo}</h2>
                <p className="text-[13px] text-tinta-2">{g.descricao}</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {g.distribuicoes
                  .filter((d) => d.total > 0)
                  .map((d) => (
                    <Cartao key={d.id} d={d} base={base} />
                  ))}
              </div>
            </div>
          ))}
          <p className="text-[12.5px] text-tinta-3">
            Os percentuais usam o total de cada quadro. Clique num item com link para abrir a lista já filtrada.
          </p>
        </>
      )}
    </>
  );
}
