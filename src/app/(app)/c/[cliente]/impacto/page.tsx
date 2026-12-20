import Link from "next/link";
import { Plus } from "lucide-react";
import { Cabecalho, Etiqueta, Prazo, Secao, Vazio } from "@/componentes/ui";
import { listarProcessos } from "@/lib/dados";
import { relatoriosImpacto } from "@/lib/dados/inventario";
import { CRITERIOS_ALTO_RISCO, INDICACOES, SITUACOES_IMPACTO, resumoRiscosImpacto, triar } from "@/lib/impacto";
import { formatarData } from "@/lib/lgpd";
import { carregarCliente } from "../carregar";

export const metadata = { title: "Relatório de impacto" };

const ORDEM = { alto_risco: 0, recomendado: 1, nao_indicado: 2 } as const;
const rotuloCriterio = (id: string) => CRITERIOS_ALTO_RISCO.find((c) => c.id === id)!;

export default async function RelatoriosImpacto({ params }: PageProps<"/c/[cliente]/impacto">) {
  const cliente = await carregarCliente(params);
  const [relatorios, processos] = await Promise.all([relatoriosImpacto.listar(cliente.id), listarProcessos(cliente.id)]);
  const base = `/c/${cliente.id}/impacto`;
  const nomes = new Map(processos.map((p) => [p.id, p.nome]));
  const triagem = processos
    .map((p) => ({ p, t: triar(p), relatorio: relatorios.find((r) => r.processo_ids.includes(p.id)) }))
    .sort((a, b) => ORDEM[a.t.indicacao] - ORDEM[b.t.indicacao] || a.p.nome.localeCompare(b.p.nome));
  const semRelatorio = triagem.filter((x) => x.t.indicacao === "alto_risco" && x.relatorio?.situacao !== "aprovado" && !x.relatorio?.versao).length;

  return (
    <>
      <Cabecalho
        titulo="Relatório de impacto à proteção de dados pessoais"
        descricao={`Documentação dos tratamentos que podem gerar riscos às liberdades civis e aos direitos fundamentais, com as medidas para mitigá-los (arts. 5º, XVII, e 38).${semRelatorio ? ` ${semRelatorio} ${semRelatorio === 1 ? "operação de alto risco provável está" : "operações de alto risco provável estão"} sem relatório aprovado.` : ""}`}
        acoes={
          <Link href={`${base}/novo`} className="botao">
            <Plus size={15} /> Novo relatório
          </Link>
        }
      />

      <Secao titulo="Relatórios">
        <div className="painel overflow-x-auto">
          {relatorios.length === 0 ? (
            <Vazio>Nenhum relatório de impacto elaborado. Comece pelas operações marcadas como alto risco provável abaixo.</Vazio>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th>Relatório</th>
                  <th>Operações de tratamento</th>
                  <th>Situação</th>
                  <th>Riscos residuais</th>
                  <th>Próxima revisão</th>
                  <th>Atualizado</th>
                </tr>
              </thead>
              <tbody>
                {relatorios.map((r) => {
                  const s = resumoRiscosImpacto(r.riscos);
                  return (
                    <tr key={r.id}>
                      <td className="max-w-[280px]">
                        <Link href={`${base}/${r.id}`} className="font-medium hover:underline">
                          {r.titulo}
                        </Link>
                        {r.codigo && <div className="font-mono text-[12px] text-tinta-3">{r.codigo}</div>}
                      </td>
                      <td className="max-w-[260px] text-tinta-2">{r.processo_ids.map((id) => nomes.get(id) ?? "Operação excluída").join("; ")}</td>
                      <td className="whitespace-nowrap">
                        <Etiqueta tom={SITUACOES_IMPACTO[r.situacao].tom}>{SITUACOES_IMPACTO[r.situacao].rotulo}</Etiqueta>
                        {r.versao > 0 && <span className="ml-1.5 text-[12px] text-tinta-3">v{r.versao}</span>}
                      </td>
                      <td className="whitespace-nowrap text-[13px]">
                        {s.total === 0 ? (
                          <span className="text-tinta-3">—</span>
                        ) : (
                          <span className="inline-flex gap-1">
                            {s.residual.alto > 0 && <Etiqueta tom="perigo">{s.residual.alto} alto</Etiqueta>}
                            {s.residual.medio > 0 && <Etiqueta tom="alerta">{s.residual.medio} médio</Etiqueta>}
                            {s.residual.baixo > 0 && <Etiqueta tom="ok">{s.residual.baixo} baixo</Etiqueta>}
                            {s.semAvaliacao > 0 && <span className="text-tinta-3">{s.semAvaliacao} sem avaliação</span>}
                          </span>
                        )}
                      </td>
                      <td>{r.proxima_revisao ? <Prazo data={r.proxima_revisao} /> : <span className="text-tinta-3">—</span>}</td>
                      <td className="whitespace-nowrap text-tinta-2">{formatarData(r.atualizado_em)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Secao>

      <Secao titulo="Quais operações pedem relatório">
        <p className="mb-3 max-w-4xl text-[13px] text-tinta-2">
          Sugestão feita a partir do registro das operações. É de <strong>alto risco</strong> o tratamento com ao menos um critério geral e um
          específico (Res. CD/ANPD nº 2/2022, art. 4º). Também é <strong>recomendado</strong> quando a hipótese legal é o legítimo interesse
          (a ANPD pode pedir o relatório, art. 10, § 3º) ou há dado sensível. O encarregado confirma os critérios no relatório.
        </p>
        <div className="painel overflow-x-auto">
          {triagem.length === 0 ? (
            <Vazio>Nenhuma operação de tratamento registrada.</Vazio>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th>Operação de tratamento</th>
                  <th>Critérios identificados</th>
                  <th>Indicação</th>
                  <th>Relatório</th>
                </tr>
              </thead>
              <tbody>
                {triagem.map(({ p, t, relatorio }) => (
                  <tr key={p.id}>
                    <td className="max-w-[260px]">
                      <Link href={`/c/${cliente.id}/inventario/${p.id}`} className="hover:underline">
                        {p.nome}
                      </Link>
                      <div className="text-[12px] text-tinta-3">{p.area}</div>
                    </td>
                    <td className="max-w-[380px] text-[13px]">
                      {t.criterios.length === 0 && !t.legitimoInteresse ? (
                        <span className="text-tinta-3">Nenhum</span>
                      ) : (
                        <ul className="space-y-0.5">
                          {t.criterios.map((c) => (
                            <li key={c.id}>
                              <span className="text-tinta">{rotuloCriterio(c.id).rotulo}</span>
                              <span className="text-tinta-3"> · {rotuloCriterio(c.id).grupo === "geral" ? "geral" : "específico"} · {c.motivo.toLowerCase()}</span>
                            </li>
                          ))}
                          {t.legitimoInteresse && <li className="text-tinta-2">Hipótese legal: legítimo interesse</li>}
                        </ul>
                      )}
                    </td>
                    <td><Etiqueta tom={INDICACOES[t.indicacao].tom}>{INDICACOES[t.indicacao].rotulo}</Etiqueta></td>
                    <td className="whitespace-nowrap">
                      {relatorio ? (
                        <Link href={`${base}/${relatorio.id}`} className="link">
                          {relatorio.codigo ?? "Abrir"} · {SITUACOES_IMPACTO[relatorio.situacao].rotulo.toLowerCase()}
                        </Link>
                      ) : t.indicacao !== "nao_indicado" ? (
                        <Link href={`${base}/novo?processo=${p.id}`} className="botao-secundario">
                          Elaborar
                        </Link>
                      ) : (
                        <span className="text-tinta-3">—</span>
                      )}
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
