import Link from "next/link";
import { Check, FileText, Printer } from "lucide-react";
import {
  classificarOcorrencia,
  encerrarNaoAplicavel,
  enviarAcoesAoPlano,
  reabrirFase,
  reabrirOcorrencia,
  salvarFase,
} from "@/app/(app)/acoes-ocorrencias";
import { Formulario } from "@/componentes/formulario";
import { FormularioFase } from "@/componentes/ocorrencias";
import { Cabecalho, Etiqueta, Prazo, tomRisco } from "@/componentes/ui";
import { listarAcoes } from "@/lib/dados";
import { ROTULOS, formatarData, formatarDataCurta } from "@/lib/lgpd";
import {
  CATEGORIAS_INCIDENTE,
  CRITERIOS_RELEVANCIA,
  FASES,
  ROTULO_TIPO,
  avaliarRelevancia,
  faseAtual,
  prazoComunicacao,
  prazoDaFase,
} from "@/lib/ocorrencias";
import { carregarOcorrencia } from "../dados";
import { CampoDaFase } from "./campos";

export const metadata = { title: "Ocorrência" };

export default async function Ocorrencia({ params, searchParams }: PageProps<"/c/[cliente]/incidentes/[id]">) {
  const { cliente, o } = await carregarOcorrencia(params);
  const sp = await searchParams;
  const base = `/c/${cliente.id}/incidentes`;
  const aqui = `${base}/${o.id}`;
  const ocultos = (
    <>
      <input type="hidden" name="cliente_id" value={cliente.id} />
      <input type="hidden" name="id" value={o.id} />
    </>
  );
  const subtitulo = (
    <>
      {o.tipo ? ROTULO_TIPO[o.tipo] : "Relato a classificar"} · conhecimento em {formatarData(o.detectado_em)}
      {o.relatado_por && <> · relatado por {o.relatado_por}</>}
    </>
  );

  // ------------------------------------------------------------ triagem
  if (!o.tipo || o.nao_aplicavel) {
    const motivo = o.fases.triagem?.respostas?.motivo;
    return (
      <>
        <Cabecalho titulo={o.titulo} descricao={subtitulo} voltar={{ href: base, rotulo: "Incidentes e não conformidades" }} />
        <div className="grid max-w-4xl gap-6 lg:grid-cols-[1fr_320px]">
          <div className="painel self-start p-5">
            <h2 className="rotulo mb-1">Relato</h2>
            <p className="whitespace-pre-line text-[14px]">{o.descricao || "Sem detalhes."}</p>
            {o.relatado_contato && <p className="mt-3 text-[13px] text-tinta-2">Contato de quem relatou: {o.relatado_contato}</p>}
          </div>
          {o.nao_aplicavel ? (
            <div className="painel p-5 text-[13.5px]">
              <Etiqueta>Encerrada como não aplicável</Etiqueta>
              <p className="mt-2 whitespace-pre-line">{String(motivo ?? "")}</p>
              <p className="ajuda mt-2">
                {formatarData(o.fases.triagem?.concluida_em ?? null)}
                {o.fases.triagem?.concluida_por && ` · ${o.fases.triagem.concluida_por}`}
              </p>
              <form action={reabrirOcorrencia} className="mt-4">
                {ocultos}
                <button className="botao-secundario">Reabrir</button>
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="painel p-5">
                <h2 className="text-[14px] font-semibold">Triagem do encarregado</h2>
                <p className="ajuda mb-3 mt-1">Classifique para iniciar o tratamento em 6 fases.</p>
                <form action={classificarOcorrencia} className="space-y-2">
                  {ocultos}
                  <button name="tipo" value="incidente" className="botao w-full justify-center">É incidente de segurança</button>
                  <button name="tipo" value="nao_conformidade" className="botao-secundario w-full justify-center">É não conformidade</button>
                </form>
                <p className="ajuda mt-3">
                  Incidente: evento que compromete a confidencialidade, integridade ou disponibilidade de dados pessoais. Não conformidade:
                  descumprimento de política, procedimento ou da lei sem esse comprometimento.
                </p>
              </div>
              <div className="painel p-5">
                <h2 className="text-[14px] font-semibold">Não se aplica</h2>
                <div className="mt-3">
                  <Formulario acao={encerrarNaoAplicavel} rotulo="Encerrar">
                    {ocultos}
                    <textarea name="motivo" rows={3} className="campo" placeholder="Por que não é incidente nem não conformidade" />
                  </Formulario>
                </div>
              </div>
            </div>
          )}
        </div>
      </>
    );
  }

  // ------------------------------------------------------- 6 fases
  const tipo = o.tipo;
  const fases = FASES[tipo];
  const atual = faseAtual(o);
  const pedida = Number(sp.fase);
  const n = pedida >= 1 && pedida <= 6 ? pedida : Math.min(atual, 6);
  const fase = fases[n - 1];
  const registro = o.fases[String(n)];
  const concluida = !!registro?.concluida_em;
  const relevancia = tipo === "incidente" ? avaliarRelevancia(o) : null;
  const limiteAnpd = prazoComunicacao(o);
  const acoes = o.acao_ids.length ? (await listarAcoes(cliente.id)).filter((a) => o.acao_ids.includes(a.id)) : [];
  const campoAcoes = tipo === "incidente" ? { fase: 6, id: "acoes_melhoria" } : { fase: 5, id: "acoes" };
  const linhasAcoes = String(o.fases[String(campoAcoes.fase)]?.respostas?.[campoAcoes.id] ?? "")
    .split("\n")
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
  const enviadas = new Set((o.fases[String(campoAcoes.fase)]?.respostas?.enviadas as string[] | undefined) ?? []);
  const aEnviar = linhasAcoes.filter((l) => !enviadas.has(l)).length;
  const historicoEficacia = (o.fases["6"]?.respostas?.historico as string[] | undefined) ?? [];
  const criterios = new Map(CRITERIOS_RELEVANCIA.map((c) => [c.valor, c.rotulo]));
  const categoria = CATEGORIAS_INCIDENTE.find((c) => c.valor === o.categoria)?.rotulo;

  return (
    <>
      <Cabecalho
        titulo={o.titulo}
        descricao={subtitulo}
        voltar={{ href: base, rotulo: "Incidentes e não conformidades" }}
        acoes={
          <>
            {tipo === "incidente" && (
              <Link href={`${aqui}/comunicacoes`} className="botao-secundario">
                <FileText size={15} /> Minutas de comunicação
              </Link>
            )}
            <Link href={`${aqui}/relatorio`} className="botao-secundario">
              <Printer size={15} /> Relatório
            </Link>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2 text-[13px]">
        <Etiqueta tom={o.situacao === "encerrado" ? "ok" : o.situacao === "aberto" ? "alerta" : "info"}>{ROTULOS.situacaoIncidente[o.situacao]}</Etiqueta>
        <Etiqueta tom={tomRisco(o.gravidade)}>Gravidade {ROTULOS.gravidade[o.gravidade].toLowerCase()}</Etiqueta>
        {categoria && <Etiqueta>{categoria}</Etiqueta>}
        {o.area && <Etiqueta>{o.area}</Etiqueta>}
        {o.descricao && <span className="ml-1 text-tinta-2">{o.descricao}</span>}
      </div>

      <ol className="mb-6 grid gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {fases.map((f) => {
          const r = o.fases[String(f.n)];
          const feita = !!r?.concluida_em;
          const limite = prazoDaFase(o, f);
          const ativa = f.n === n;
          return (
            <li key={f.n}>
              <Link
                href={`${aqui}?fase=${f.n}`}
                className={`block h-full rounded-md border px-3 py-2 text-[13px] ${
                  ativa ? "border-marca bg-marca-clara" : "border-linha bg-superficie hover:border-linha-forte"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                      feita ? "bg-ok text-white" : f.n === atual ? "bg-marca text-white" : "bg-lateral text-tinta-3"
                    }`}
                  >
                    {feita ? <Check size={12} strokeWidth={3} /> : f.n}
                  </span>
                  <span className="font-medium">{f.nome}</span>
                </div>
                <div className="mt-1 text-[12px] text-tinta-3">
                  {feita ? (
                    <>concluída {formatarDataCurta(r!.concluida_em)}</>
                  ) : limite ? (
                    <Prazo data={limite.toISOString()} />
                  ) : f.prazo ? (
                    <>{f.prazo.rotulo}</>
                  ) : (
                    <>sem prazo fixo</>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="painel p-5">
          <div className="mb-4 border-b border-linha pb-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[16px] font-semibold">
                <span className="font-mono text-tinta-3">{n}/6</span> {fase.nome}
              </h2>
              {fase.prazo && <span className="text-[12.5px] text-tinta-3">Prazo: {fase.prazo.rotulo}</span>}
            </div>
            <p className="mt-1 text-[13.5px] text-tinta-2">{fase.objetivo}</p>
            {concluida && (
              <div className="mt-2 flex flex-wrap items-center gap-3 text-[13px]">
                <Etiqueta tom="ok">
                  Concluída em {formatarData(registro!.concluida_em)}
                  {registro!.concluida_por && ` · ${registro!.concluida_por}`}
                </Etiqueta>
                <form action={reabrirFase}>
                  {ocultos}
                  <input type="hidden" name="fase" value={n} />
                  <button className="text-tinta-2 underline hover:text-tinta">Reabrir esta fase{n < 6 ? " e as seguintes" : ""}</button>
                </form>
              </div>
            )}
            {!concluida && n > atual && (
              <p className="mt-2 text-[13px] text-alerta">Pode adiantar o registro, mas a fase só pode ser concluída depois da fase {atual}.</p>
            )}
          </div>

          {tipo === "nao_conformidade" && n === 6 && historicoEficacia.length > 0 && (
            <div className="mb-4 rounded-md border border-alerta/25 bg-alerta-fundo px-3 py-2 text-[13px]">
              <p className="font-medium">Avaliações anteriores</p>
              <ul className="mt-1 list-disc pl-5">
                {historicoEficacia.map((h, i) => <li key={i}>{h}</li>)}
              </ul>
            </div>
          )}

          <FormularioFase acao={salvarFase} podeConcluir={n <= atual} concluida={concluida}>
            {ocultos}
            <input type="hidden" name="fase" value={n} />
            {fase.campos.map((c) => (
              <CampoDaFase key={c.id} c={c} valor={registro?.respostas?.[c.id]} />
            ))}
          </FormularioFase>
        </div>

        <aside className="space-y-4">
          {relevancia && (
            <div className="painel p-4 text-[13.5px]">
              <h3 className="rotulo mb-2">Risco ou dano relevante</h3>
              {relevancia.relevante === null ? (
                <p className="text-tinta-2">Avaliação pendente. Preencha a fase 2 (análise).</p>
              ) : relevancia.relevante ? (
                <>
                  <Etiqueta tom="perigo">Comunicar à ANPD e aos titulares</Etiqueta>
                  <p className="mt-2 text-tinta-2">
                    Pode afetar significativamente os titulares e envolve{" "}
                    {relevancia.criterios.map((c) => criterios.get(c)?.toLowerCase()).join("; ")}.
                  </p>
                </>
              ) : (
                <>
                  <Etiqueta tom="ok">Sem comunicação obrigatória</Etiqueta>
                  <p className="mt-2 text-tinta-2">
                    {relevancia.criterios.length === 0
                      ? "Não envolve nenhum dos critérios do art. 5º da Res. 15/2024."
                      : "Envolve critério do art. 5º, mas a análise concluiu que não afeta significativamente os titulares."}{" "}
                    Registre a justificativa e mantenha o registro.
                  </p>
                </>
              )}
              <p className="ajuda mt-2">Res. CD/ANPD nº 15/2024, art. 5º: efeito significativo e ao menos um critério.</p>
            </div>
          )}

          {tipo === "incidente" && (
            <div className="painel p-4 text-[13.5px]">
              <h3 className="rotulo mb-2">Comunicação</h3>
              <dl className="space-y-1.5">
                <div className="flex justify-between gap-2">
                  <dt className="text-tinta-2">ANPD</dt>
                  <dd className="text-right">
                    {o.comunicado_anpd_em ? (
                      <>em {formatarData(o.comunicado_anpd_em)}</>
                    ) : limiteAnpd ? (
                      <>
                        até {formatarDataCurta(limiteAnpd)} · <Prazo data={limiteAnpd.toISOString()} />
                      </>
                    ) : (
                      <span className="text-tinta-3">não exigida</span>
                    )}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-tinta-2">Titulares</dt>
                  <dd className="text-right">
                    {o.comunicado_titulares_em ? (
                      <>em {formatarData(o.comunicado_titulares_em)}</>
                    ) : limiteAnpd ? (
                      <>até {formatarDataCurta(limiteAnpd)}</>
                    ) : (
                      <span className="text-tinta-3">não exigida</span>
                    )}
                  </dd>
                </div>
              </dl>
              <p className="ajuda mt-2">
                3 dias úteis contados do conhecimento de que o incidente afetou dados pessoais. Informações ainda não disponíveis podem ser
                complementadas em até 20 dias úteis (art. 6º, § 3º).
              </p>
              <Link href={`${aqui}/comunicacoes`} className="link mt-2 inline-block text-[13px]">Gerar minutas de comunicação</Link>
            </div>
          )}

          <div className="painel p-4 text-[13.5px]">
            <h3 className="rotulo mb-2">Plano de ação</h3>
            {acoes.length > 0 ? (
              <ul className="space-y-1.5">
                {acoes.map((a) => (
                  <li key={a.id} className="flex items-start justify-between gap-2">
                    <span>{a.titulo}</span>
                    <Etiqueta tom={a.situacao === "concluida" ? "ok" : "neutro"}>{ROTULOS.situacaoAcao[a.situacao]}</Etiqueta>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-tinta-2">
                Nenhuma ação enviada. Escreva as {tipo === "incidente" ? "ações de melhoria na fase 6" : "ações corretivas na fase 5"}, uma por linha.
              </p>
            )}
            {aEnviar > 0 && (
              <form action={enviarAcoesAoPlano} className="mt-3">
                {ocultos}
                <button className="botao-secundario w-full justify-center">
                  Enviar {aEnviar} {aEnviar === 1 ? "ação" : "ações"} ao plano
                </button>
              </form>
            )}
            {sp.enviadas && Number(sp.enviadas) > 0 && (
              <p className="mt-2 text-[12.5px] text-ok">
                {sp.enviadas} {Number(sp.enviadas) === 1 ? "ação enviada" : "ações enviadas"}.{" "}
                <Link href={`/c/${cliente.id}/plano`} className="underline">Ver plano</Link>
              </p>
            )}
          </div>

          {atual <= 2 && (
            <div className="painel p-4 text-[13.5px]">
              <h3 className="rotulo mb-2">Reclassificar</h3>
              <form action={classificarOcorrencia}>
                {ocultos}
                <button name="tipo" value={tipo === "incidente" ? "nao_conformidade" : "incidente"} className="text-left text-tinta-2 underline hover:text-tinta">
                  Tratar como {tipo === "incidente" ? "não conformidade" : "incidente de segurança"}
                </button>
              </form>
              <p className="ajuda mt-1">As fases recomeçam. Disponível até concluir a fase 2.</p>
              <details className="mt-3">
                <summary className="cursor-pointer text-tinta-2">Encerrar como não aplicável</summary>
                <div className="mt-2">
                  <Formulario acao={encerrarNaoAplicavel} rotulo="Encerrar">
                    {ocultos}
                    <textarea name="motivo" rows={3} className="campo" placeholder="Por que não se aplica" />
                  </Formulario>
                </div>
              </details>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
