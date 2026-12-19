import Link from "next/link";
import { Plus } from "lucide-react";
import { Cabecalho, Etiqueta, Indicador, Prazo, Vazio, tomRisco } from "@/componentes/ui";
import { listarIncidentes } from "@/lib/dados";
import { ROTULOS, diasAte, formatarData, formatarDataCurta } from "@/lib/lgpd";
import { FASES, ROTULO_TIPO, faseAtual, prazoComunicacao, proximoPrazo } from "@/lib/ocorrencias";
import type { Incidente } from "@/lib/tipos";
import { carregarCliente } from "../carregar";

export const metadata = { title: "Incidentes e não conformidades" };

const ABAS = {
  incidentes: "Incidentes de segurança",
  nao_conformidades: "Não conformidades",
  triagem: "A classificar",
  encerrados: "Encerrados",
} as const;
type Aba = keyof typeof ABAS;

function filtrar(lista: Incidente[], aba: Aba) {
  if (aba === "encerrados") return lista.filter((o) => o.situacao === "encerrado");
  const abertas = lista.filter((o) => o.situacao !== "encerrado");
  if (aba === "triagem") return abertas.filter((o) => !o.tipo);
  return abertas.filter((o) => o.tipo === (aba === "incidentes" ? "incidente" : "nao_conformidade"));
}

export default async function Ocorrencias({ params, searchParams }: PageProps<"/c/[cliente]/incidentes">) {
  const cliente = await carregarCliente(params);
  const sp = await searchParams;
  const todas = await listarIncidentes(cliente.id);
  const padrao = (["incidentes", "triagem", "nao_conformidades"] as Aba[]).find((a) => filtrar(todas, a).length) ?? "incidentes";
  const aba: Aba = typeof sp.aba === "string" && sp.aba in ABAS ? (sp.aba as Aba) : padrao;
  const itens = filtrar(todas, aba);
  const base = `/c/${cliente.id}/incidentes`;

  const triagem = filtrar(todas, "triagem").length;
  const comunicacoes = todas.filter((o) => prazoComunicacao(o));
  const vencidas = todas.filter((o) => {
    const p = proximoPrazo(o);
    return p && diasAte(p.data) < 0;
  }).length;

  return (
    <>
      <Cabecalho
        titulo="Incidentes e não conformidades"
        descricao="Tratamento em 6 fases. Incidente que possa causar risco ou dano relevante aos titulares deve ser comunicado à ANPD e aos titulares em até 3 dias úteis do conhecimento (Res. CD/ANPD nº 15/2024). Os registros ficam guardados por no mínimo 5 anos."
        acoes={
          <>
            <Link href={`${base}/novo?tipo=nao_conformidade`} className="botao-secundario">
              <Plus size={15} /> Não conformidade
            </Link>
            <Link href={`${base}/novo?tipo=incidente`} className="botao">
              <Plus size={15} /> Incidente
            </Link>
          </>
        }
      />

      <div className="painel mb-6 grid grid-cols-2 gap-y-4 px-5 py-4 md:grid-cols-4">
        <Indicador valor={filtrar(todas, "incidentes").length} rotulo="Incidentes em tratamento" href={`${base}?aba=incidentes`} />
        <Indicador valor={filtrar(todas, "nao_conformidades").length} rotulo="Não conformidades em tratamento" href={`${base}?aba=nao_conformidades`} />
        <Indicador valor={triagem} rotulo="Relatos a classificar" tom={triagem ? "alerta" : undefined} href={`${base}?aba=triagem`} />
        <Indicador valor={vencidas} rotulo="Com prazo vencido" tom={vencidas ? "perigo" : undefined} />
      </div>

      {comunicacoes.length > 0 && (
        <div className="mb-6 rounded-md border border-perigo/25 bg-perigo-fundo px-4 py-3 text-[13.5px]">
          <p className="font-medium text-perigo">Comunicação à ANPD em aberto</p>
          <ul className="mt-1 space-y-0.5">
            {comunicacoes.map((o) => {
              const limite = prazoComunicacao(o)!;
              return (
                <li key={o.id}>
                  <Link href={`${base}/${o.id}`} className="underline">{o.titulo}</Link> · prazo {formatarData(limite)} · <Prazo data={limite.toISOString()} />
                  {o.risco_relevante === null || o.risco_relevante === undefined ? " · análise de relevância pendente" : ""}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <nav className="mb-4 flex flex-wrap gap-1 border-b border-linha text-[13.5px]">
        {(Object.keys(ABAS) as Aba[]).map((a) => {
          const n = filtrar(todas, a).length;
          return (
            <Link
              key={a}
              href={`${base}?aba=${a}`}
              className={`-mb-px border-b-2 px-3 py-2 ${aba === a ? "border-marca font-medium text-tinta" : "border-transparent text-tinta-2 hover:text-tinta"}`}
            >
              {ABAS[a]} <span className="font-mono text-[12px] text-tinta-3">{n}</span>
            </Link>
          );
        })}
      </nav>

      {itens.length === 0 ? (
        <div className="painel">
          <Vazio>
            {aba === "triagem"
              ? "Nenhum relato aguardando classificação. Relatos enviados pelo portal aparecem aqui."
              : aba === "encerrados"
                ? "Nenhuma ocorrência encerrada."
                : "Nada em tratamento."}
          </Vazio>
        </div>
      ) : (
        <div className="painel overflow-x-auto">
          <table className="tabela">
            <thead>
              <tr>
                <th>Ocorrência</th>
                {aba === "encerrados" && <th>Tipo</th>}
                <th>Conhecimento</th>
                <th>Gravidade</th>
                <th>Fase</th>
                <th>{aba === "encerrados" ? "Encerrada em" : "Próximo prazo"}</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((o) => {
                const n = faseAtual(o);
                const fase = o.tipo ? FASES[o.tipo].find((f) => f.n === n) : null;
                const prazo = proximoPrazo(o);
                return (
                  <tr key={o.id}>
                    <td className="max-w-[420px]">
                      <Link href={`${base}/${o.id}`} className="font-medium hover:underline">{o.titulo}</Link>
                      {o.relatado_por && <div className="text-[12.5px] text-tinta-3">relatado por {o.relatado_por}</div>}
                    </td>
                    {aba === "encerrados" && <td className="text-tinta-2">{o.tipo ? ROTULO_TIPO[o.tipo] : "Não aplicável"}</td>}
                    <td className="whitespace-nowrap text-tinta-2">{formatarDataCurta(o.detectado_em)}</td>
                    <td>{o.tipo ? <Etiqueta tom={tomRisco(o.gravidade)}>{ROTULOS.gravidade[o.gravidade]}</Etiqueta> : <span className="text-tinta-3">—</span>}</td>
                    <td className="whitespace-nowrap">
                      {!o.tipo ? (
                        <Etiqueta tom="alerta">Triagem</Etiqueta>
                      ) : o.nao_aplicavel ? (
                        <span className="text-tinta-3">não aplicável</span>
                      ) : n === 7 ? (
                        <span className="text-tinta-2">6 fases concluídas</span>
                      ) : (
                        <>
                          <span className="font-mono text-[12.5px] text-tinta-3">{n}/6</span> {fase?.nome}
                        </>
                      )}
                    </td>
                    <td className="whitespace-nowrap">
                      {aba === "encerrados" ? (
                        <span className="text-tinta-2">{formatarDataCurta(o.encerrado_em ?? null)}</span>
                      ) : prazo ? (
                        <>
                          <span className="text-tinta-2">{prazo.rotulo}</span> · <Prazo data={prazo.data.toISOString()} />
                        </>
                      ) : !o.tipo ? (
                        <span className={diasAte(o.detectado_em) < -1 ? "text-alerta" : "text-tinta-3"}>classificar</span>
                      ) : (
                        <span className="text-tinta-3">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="ajuda mt-4">
        Qualquer pessoa pode relatar um problema pelo portal:{" "}
        <Link href={`/portal/${cliente.slug}/relato`} className="link" target="_blank">/portal/{cliente.slug}/relato</Link>
      </p>
    </>
  );
}
