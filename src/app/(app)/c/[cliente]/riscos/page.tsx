import Link from "next/link";
import { CalendarCheck, Download, FileSignature, Plus } from "lucide-react";
import { Pontuacao } from "@/componentes/inventario";
import { Cabecalho, Etiqueta, Indicador, Vazio } from "@/componentes/ui";
import { formatarDataCurta } from "@/lib/lgpd";
import { ROTULO_ORIGEM, SITUACOES, resumoRiscos, rotuloResposta, type ItemRisco, type SituacaoRisco } from "@/lib/riscos";
import type { OrigemRisco } from "@/lib/tipos";
import { revisoesRiscos } from "@/lib/dados/inventario";
import { diaDe } from "@/lib/relatorio-mensal";
import { ultimaRevisao } from "@/lib/revisao-riscos";
import { carregarCliente } from "../carregar";
import { carregarRiscos } from "./dados";
import { MatrizRiscos } from "./matriz";

export const metadata = { title: "Mapa de riscos" };

type Filtros = { vista?: string; celula?: string; situacao?: string; origem?: string };

export default async function MapaDeRiscos({ params, searchParams }: PageProps<"/c/[cliente]/riscos">) {
  const cliente = await carregarCliente(params);
  const sp = (await searchParams) as Filtros;
  const [todos, revisoes] = await Promise.all([carregarRiscos(cliente.id), revisoesRiscos.listar(cliente.id)]);
  const ultimaRev = ultimaRevisao(revisoes);
  const revisaoVencida = ultimaRev ? ultimaRev.proxima_em < diaDe(new Date()) : todos.length > 0;
  const base = `/c/${cliente.id}/riscos`;
  const residual = sp.vista === "residual";
  const r = resumoRiscos(todos);

  const link = (mudar: Partial<Filtros>) => {
    const q = new URLSearchParams(Object.entries({ ...sp, ...mudar }).filter(([, v]) => v) as [string, string][]);
    const s = q.toString();
    return s ? `${base}?${s}` : base;
  };

  const itens = todos.filter((i) => {
    if (sp.situacao && i.situacao !== sp.situacao) return false;
    if (sp.origem && i.origem !== sp.origem) return false;
    if (sp.celula) {
      const [ci, cp] = sp.celula.split("-").map(Number);
      const ii = residual ? i.residualImpacto : i.impacto;
      const pp = residual ? i.residualProbabilidade : i.probabilidade;
      if (ii !== ci || pp !== cp) return false;
    }
    return true;
  });
  const filtrando = !!(sp.situacao || sp.origem || sp.celula);
  const contagemSituacao = (s: SituacaoRisco) => todos.filter((i) => i.situacao === s).length;
  const origens = (Object.keys(ROTULO_ORIGEM) as OrigemRisco[]).filter((o) => todos.some((i) => i.origem === o));

  return (
    <>
      <Cabecalho
        titulo="Mapa de riscos"
        descricao="Riscos à privacidade do registro das operações e outros riscos, com tratamento, risco residual e decisão da diretoria (art. 50, § 2º, I, d)."
        acoes={
          <>
            <a href={`${base}/xlsx`} className="botao-secundario">
              <Download size={14} /> Excel
            </a>
            <Link href={`${base}/revisoes`} className="botao-secundario">
              <CalendarCheck size={14} /> Revisões
            </Link>
            <Link href={`${base}/diretoria`} className="botao-secundario">
              <FileSignature size={14} /> Relatório à diretoria
            </Link>
            <Link href={`${base}/novo`} className="botao">
              <Plus size={15} /> Outro risco
            </Link>
          </>
        }
      />

      <p className={`-mt-2 mb-4 text-[13px] ${revisaoVencida ? "text-alerta" : "text-tinta-2"}`}>
        {ultimaRev ? (
          <>
            Última revisão em {formatarDataCurta(`${ultimaRev.realizada_em}T12:00:00`)} · próxima em {formatarDataCurta(`${ultimaRev.proxima_em}T12:00:00`)}
            {revisaoVencida && " (vencida)"} ·{" "}
          </>
        ) : (
          todos.length > 0 && <>Nenhuma revisão periódica registrada · </>
        )}
        {todos.length > 0 && (
          <Link href={`${base}/revisoes/nova`} className="underline">registrar revisão</Link>
        )}
      </p>

      <div className="painel mb-8 grid grid-cols-2 gap-y-4 px-5 py-4 md:grid-cols-5">
        <Indicador valor={r.total} rotulo="Riscos analisados" />
        <Indicador valor={r.altos} rotulo="Inerentes altos" tom={r.altos ? "perigo" : undefined} />
        <Indicador valor={r.semTratamento} rotulo="Sem tratamento" tom={r.semTratamento ? "perigo" : undefined} href={link({ situacao: "sem_tratamento", celula: undefined })} />
        <Indicador valor={r.aguardando} rotulo="Aguardando diretoria" tom={r.aguardando ? "alerta" : undefined} href={link({ situacao: "aguardando_diretoria", celula: undefined })} />
        <Indicador valor={r.vencidas} rotulo="Ações com prazo vencido" tom={r.vencidas ? "alerta" : undefined} />
      </div>

      {todos.length === 0 ? (
        <div className="painel">
          <Vazio>
            Nenhum risco analisado ainda. Preencha a análise de risco nas operações de tratamento, no uso compartilhado, nos sistemas e
            nos operadores, ou importe a planilha do registro das operações.
          </Vazio>
        </div>
      ) : (
        <div className="grid gap-8 xl:grid-cols-[420px_minmax(0,1fr)]">
          <div>
            <div className="painel p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-[14px] font-semibold">{residual ? "Risco residual" : "Risco inerente"}</h2>
                <div className="flex rounded-campo border border-linha text-[12.5px]">
                  <Link href={link({ vista: undefined, celula: undefined })} className={`px-2.5 py-1 ${!residual ? "bg-marca-clara font-medium" : "text-tinta-2"}`}>
                    Inerente
                  </Link>
                  <Link href={link({ vista: "residual", celula: undefined })} className={`border-l border-linha px-2.5 py-1 ${residual ? "bg-marca-clara font-medium" : "text-tinta-2"}`}>
                    Residual
                  </Link>
                </div>
              </div>
              <div className="mb-1 text-[11.5px] uppercase tracking-[0.06em] text-tinta-3">Impacto</div>
              <MatrizRiscos itens={todos} residual={residual} selecionada={sp.celula} hrefCelula={(i, p) => link({ celula: sp.celula === `${i}-${p}` ? undefined : `${i}-${p}` })} />
              <p className="ajuda mt-3">
                {residual
                  ? `${todos.filter((i) => i.residualPontos !== null).length} de ${todos.length} riscos com residual avaliado.`
                  : "Até 6 pontos é baixo, de 7 a 14 é médio, 15 ou mais é alto."}{" "}
                Clique numa célula para filtrar.
              </p>
            </div>

            <div className="mt-5 space-y-1 text-[13px]">
              <h3 className="rotulo mb-1">Situação</h3>
              {(Object.keys(SITUACOES) as SituacaoRisco[])
                .filter((s) => contagemSituacao(s) > 0)
                .map((s) => (
                  <Link
                    key={s}
                    href={link({ situacao: sp.situacao === s ? undefined : s })}
                    title={SITUACOES[s].ajuda}
                    className={`flex items-center justify-between rounded px-2 py-1 ${sp.situacao === s ? "bg-lateral font-medium" : "hover:bg-lateral"}`}
                  >
                    <Etiqueta tom={SITUACOES[s].tom}>{SITUACOES[s].rotulo}</Etiqueta>
                    <span className="font-mono text-tinta-2">{contagemSituacao(s)}</span>
                  </Link>
                ))}
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-[13px]">
              <span className="text-tinta-2">Origem:</span>
              <Link href={link({ origem: undefined })} className={!sp.origem ? "font-medium text-marca" : "text-tinta-2 hover:text-tinta"}>
                Todas
              </Link>
              {origens.map((o) => (
                <Link key={o} href={link({ origem: o })} className={sp.origem === o ? "font-medium text-marca" : "text-tinta-2 hover:text-tinta"}>
                  {ROTULO_ORIGEM[o]}
                </Link>
              ))}
              {filtrando && (
                <Link href={link({ situacao: undefined, origem: undefined, celula: undefined })} className="ml-auto text-tinta-2 underline">
                  Limpar filtros ({itens.length} de {todos.length})
                </Link>
              )}
            </div>
            <div className="painel overflow-x-auto">
              {itens.length === 0 ? (
                <Vazio>Nenhum risco com estes filtros.</Vazio>
              ) : (
                <table className="tabela">
                  <thead>
                    <tr>
                      <th>Risco</th>
                      <th>Inerente</th>
                      <th>Tratamento</th>
                      <th>Residual</th>
                      <th>Situação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itens.map((i) => (
                      <LinhaRisco key={i.chave} item={i} href={`${base}/${i.chave}`} />
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function LinhaRisco({ item: i, href }: { item: ItemRisco; href: string }) {
  return (
    <tr>
      <td className="max-w-[340px]">
        <Link href={href} className="font-medium hover:underline">
          {i.titulo}
        </Link>
        <div className="text-[12px] text-tinta-3">
          {ROTULO_ORIGEM[i.origem]}
          {i.area && ` · ${i.area}`}
        </div>
        {i.descricao && <div className="mt-0.5 line-clamp-2 text-[12.5px] text-tinta-2">{i.descricao}</div>}
      </td>
      <td>
        <Pontuacao impacto={i.impacto} probabilidade={i.probabilidade} />
      </td>
      <td className="max-w-[260px] text-[12.5px]">
        {i.resposta && <div className="font-medium">{rotuloResposta(i.resposta)}</div>}
        {i.acao ? <div className="line-clamp-2 text-tinta-2">{i.acao}</div> : !i.resposta && <span className="text-tinta-3">—</span>}
        {(i.responsavel || i.prazo) && (
          <div className={i.acaoVencida ? "text-perigo" : "text-tinta-3"}>
            {[i.responsavel, i.prazo && `até ${formatarDataCurta(i.prazo)}`].filter(Boolean).join(" · ")}
            {i.acaoVencida && " (vencido)"}
          </div>
        )}
        {i.planoAcao && <div className="text-tinta-3">No plano de ação{i.planoAcao.situacao === "concluida" ? " · concluída" : ""}</div>}
      </td>
      <td>
        {i.residualPontos !== null ? (
          <>
            <Pontuacao impacto={i.residualImpacto} probabilidade={i.residualProbabilidade} />
            {i.residualEstimado && <div className="text-[11.5px] text-tinta-3">igual ao inerente</div>}
          </>
        ) : (
          <span className="text-tinta-3">—</span>
        )}
      </td>
      <td>
        <Etiqueta tom={SITUACOES[i.situacao].tom}>{SITUACOES[i.situacao].rotulo}</Etiqueta>
      </td>
    </tr>
  );
}
