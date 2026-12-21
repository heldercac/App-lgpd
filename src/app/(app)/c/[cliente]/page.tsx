import { PAPEIS_TERCEIRO, papelDe } from "@/lib/agentes";
import Link from "next/link";
import { Cabecalho, Etiqueta, Indicador, Prazo, Secao, Vazio } from "@/componentes/ui";
import { listarAcoes, listarAvaliacoes, listarIncidentes, listarProcessos, listarSolicitacoes } from "@/lib/dados";
import { calcularResultado, obterModelo } from "@/lib/questionarios/modelos";
import { ROTULOS, baseLegalDeSensivel, diasAte, formatarData } from "@/lib/lgpd";
import { documentos as tabelaDocumentos, fornecedores as tabelaOperadores, avaliacoesLegitimo, transferencias, sistemas as tabelaSistemas, compartilhamentos as tabelaCompartilhamentos, relatoriosImpacto, revisoesRiscos, acoesEducativas, sitesCookies } from "@/lib/dados/inventario";
import { ultimosRegistros } from "@/lib/dados/cookies";
import { situacaoSite } from "@/lib/cookies";
import { triar } from "@/lib/impacto";
import { indicios, indiciosSemRegistro, situacaoTransferencia } from "@/lib/transferencia";
import { situacaoOperador } from "@/lib/operadores";
import type { Avaliacao, Documento, Fornecedor, Processo } from "@/lib/tipos";
import { prazoComunicacao } from "@/lib/ocorrencias";
import { reavaliacoesDoCliente } from "@/lib/reavaliacoes";
import { diaDe } from "@/lib/relatorio-mensal";
import { resumoRiscos } from "@/lib/riscos";
import { carregarRiscos } from "./riscos/dados";
import { carregarCliente } from "./carregar";


function pontosDeAtencao(processos: Processo[], temEncarregado: boolean, operadores: Fornecedor[], avaliacoes: Avaliacao[], docs: Documento[]) {
  const pontos: { texto: string; href?: string }[] = [];
  if (!temEncarregado) pontos.push({ texto: "Encarregado não nomeado. A identidade e o contato devem ser públicos (art. 41)." });
  if (processos.length === 0) pontos.push({ texto: "Nenhuma operação de tratamento registrada. Comece pelo RH, que concentra a maior parte dos dados pessoais.", href: "inventario/novo" });
  for (const p of processos) {
    if (!p.retencao || /não definido/i.test(p.retencao))
      pontos.push({ texto: `“${p.nome}” sem prazo de conservação definido.`, href: `inventario/${p.id}` });
    if (p.dados_sensiveis && !baseLegalDeSensivel(p.base_legal))
      pontos.push({ texto: `“${p.nome}” trata dado pessoal sensível, mas a base legal escolhida é do art. 7º. Use uma hipótese do art. 11.`, href: `inventario/${p.id}` });
    if (p.transferencia_internacional && !p.compartilhamento)
      pontos.push({ texto: `“${p.nome}” tem transferência internacional sem o destinatário informado.`, href: `inventario/${p.id}` });
  }
  for (const f of operadores) {
    const s = situacaoOperador(f, avaliacoes);
    const href = `inventario/fornecedores/${f.id}`;
    const info = PAPEIS_TERCEIRO[papelDe(f)];
    const quem = info.rotulo;
    const sensivel = processos.some((p) => p.dados_sensiveis && p.fornecedor_ids?.includes(f.id));
    if (s.aditivo !== "assinado" && (sensivel || s.meses === 12))
      pontos.push({ texto: `${quem} “${f.nome}” sem ${info.instrumento.toLowerCase()} assinado (${info.instrumentoBase}).`, href });
    if (!s.emAndamento && diasAte(s.proxima) <= 0)
      pontos.push({ texto: s.ultima ? `${quem} “${f.nome}” com verificação vencida.` : `${quem} “${f.nome}” nunca foi verificado.`, href });
  }
  if (processos.length > 0 && !docs.some((d) => d.modelo === "politica-privacidade" && d.versao > 0))
    pontos.push({ texto: "Sem política de privacidade aprovada. O titular tem direito a informações claras sobre o tratamento (art. 9º).", href: "documentos" });
  const hoje = new Date().toISOString().slice(0, 10);
  for (const d of docs)
    if (d.proxima_revisao && d.proxima_revisao < hoje)
      pontos.push({ texto: `Documento “${d.titulo}” com revisão vencida.`, href: `documentos/${d.id}` });
  return pontos;
}

export default async function VisaoGeral({ params }: PageProps<"/c/[cliente]">) {
  const cliente = await carregarCliente(params);
  const [processos, solicitacoes, incidentes, acoes, avaliacoes, operadores] = await Promise.all([
    listarProcessos(cliente.id),
    listarSolicitacoes(cliente.id),
    listarIncidentes(cliente.id),
    listarAcoes(cliente.id),
    listarAvaliacoes(cliente.id),
    tabelaOperadores.listar(cliente.id),
  ]);
  const [docs, mapaRiscos] = await Promise.all([tabelaDocumentos.listar(cliente.id), carregarRiscos(cliente.id)]);
  const ultimoDiagnostico = avaliacoes.find((a) => a.situacao === "respondida" && a.modelo === "diagnostico-situacional");
  const modeloDiag = obterModelo("diagnostico-situacional")!;
  const maturidade = ultimoDiagnostico ? calcularResultado(modeloDiag, ultimoDiagnostico.respostas).geral : null;

  const abertas = solicitacoes.filter((s) => s.situacao === "recebida" || s.situacao === "em_analise");
  const concluidas = acoes.filter((a) => a.situacao === "concluida").length;
  const pct = acoes.length ? Math.round((concluidas / acoes.length) * 100) : 0;
  const proximasAcoes = acoes.filter((a) => a.situacao !== "concluida").slice(0, 5);
  const pontos = pontosDeAtencao(processos, !!cliente.encarregado_nome, operadores, avaliacoes, docs);
  const rr = resumoRiscos(mapaRiscos);
  if (rr.semTratamento) pontos.unshift({ texto: `${rr.semTratamento} ${rr.semTratamento === 1 ? "risco médio ou alto sem tratamento" : "riscos médios ou altos sem tratamento"}.`, href: "riscos?situacao=sem_tratamento" });
  if (rr.aguardando) pontos.unshift({ texto: `${rr.aguardando} ${rr.aguardando === 1 ? "risco residual acima de baixo aguarda" : "riscos residuais acima de baixo aguardam"} decisão da diretoria.`, href: "riscos?situacao=aguardando_diretoria" });
  // registro das operações e diagnóstico (operadores e documentos já entram nos pontos acima)
  const [revisoes, impactos, legitimos, transf, sis, comp, educ, sitesCk, ultimosCk] = await Promise.all([
    revisoesRiscos.listar(cliente.id),
    relatoriosImpacto.listar(cliente.id),
    avaliacoesLegitimo.listar(cliente.id),
    transferencias.listar(cliente.id),
    tabelaSistemas.listar(cliente.id),
    tabelaCompartilhamentos.listar(cliente.id),
    acoesEducativas.listar(cliente.id),
    sitesCookies.listar(cliente.id),
    ultimosRegistros(cliente.id),
  ]);
  const semCadastro = indiciosSemRegistro(indicios(processos, sis, comp), transf).length;
  if (semCadastro)
    pontos.push({ texto: `${semCadastro} ${semCadastro === 1 ? "indício" : "indícios"} de transferência internacional no registro sem mecanismo do art. 33 cadastrado.`, href: "transferencias" });
  for (const t of transf)
    if (situacaoTransferencia(t) === "sem_mecanismo")
      pontos.push({ texto: `Transferência internacional para “${t.destinatario}” sem mecanismo do art. 33.`, href: `transferencias/${t.id}` });
  for (const p of processos.filter((x) => x.base_legal === "legitimo_interesse")) {
    const li = legitimos.find((x) => x.processo_id === p.id && x.versao > 0);
    if (!li) pontos.push({ texto: `“${p.nome}” usa legítimo interesse sem avaliação aprovada (arts. 7º, IX, e 10).`, href: `legitimo-interesse/novo?processo=${p.id}` });
    else if (li.conclusao === "desfavoravel")
      pontos.push({ texto: `Avaliação de legítimo interesse de “${p.nome}” é desfavorável: troque a hipótese legal ou interrompa o tratamento.`, href: `legitimo-interesse/${li.id}` });
  }
  for (const p of processos) {
    if (!triar(p).altoRisco) continue;
    const ri = impactos.find((x) => x.processo_ids.includes(p.id));
    if (!ri) pontos.push({ texto: `“${p.nome}” tem critérios de alto risco e não tem relatório de impacto (art. 38).`, href: `impacto/novo?processo=${p.id}` });
    else if (!ri.versao) pontos.push({ texto: `Relatório de impacto de “${p.nome}” ainda não foi aprovado.`, href: `impacto/${ri.id}` });
  }
  const revisaoMapa = { cliente_id: cliente.id, fornecedores: operadores, documentos: [], avaliacoes, processos, revisoesRiscos: revisoes, relatoriosImpacto: impactos, avaliacoesLegitimo: legitimos, transferencias: transf, acoesEducativas: educ, sitesCookies: sitesCk };
  for (const s of sitesCk) {
    const sc = situacaoSite(s, ultimosCk.get(s.id) ?? null, diaDe(new Date()));
    if (sc === "sem_cookies") pontos.push({ texto: `Banner de cookies de ${s.dominio || s.nome} sem a lista de cookies.`, href: `cookies/${s.id}/editar` });
    else if (sc === "sem_registro") pontos.push({ texto: `Banner de cookies de ${s.dominio || s.nome} ainda não registrou escolhas: confira a instalação.`, href: `cookies/${s.id}` });
  }
  for (const r of reavaliacoesDoCliente(revisaoMapa, diaDe(new Date()))) {
    if (r.situacao !== "vencida" || r.tipo === "operador" || r.tipo === "documento") continue;
    pontos.push({
      texto:
        r.tipo === "diagnostico"
          ? "Diagnóstico de maturidade com mais de 12 meses: refaça para medir a evolução."
          : r.tipo === "cookies"
            ? `Cookies de ${r.titulo}: ${r.detalhe.startsWith("Lista") ? "lista nunca conferida no site" : "revisão anual vencida"}.`
          : r.tipo === "educacao"
            ? r.titulo.startsWith("Eficácia: ")
              ? `Ação educativa “${r.titulo.slice(10)}” com avaliação de eficácia vencida.`
              : `${r.titulo}: ${r.detalhe.startsWith("Nunca") ? "nenhuma ação educativa registrada" : "ação educativa anual vencida"} (art. 41, § 2º, III).`
          : r.tipo === "transferencia"
            ? `Transferência internacional para ${r.titulo} com revisão vencida.`
            : r.tipo === "legitimo"
            ? `Avaliação de legítimo interesse “${r.titulo}” com revisão vencida desde ${formatarData(`${r.data}T12:00:00`)}.`
            : r.tipo === "impacto"
            ? `Relatório de impacto “${r.titulo}” com revisão vencida desde ${formatarData(`${r.data}T12:00:00`)}.`
            : r.tipo === "riscos"
            ? r.detalhe === "Nenhuma revisão registrada"
              ? "Mapa de riscos sem revisão periódica registrada (semestral)."
              : `Revisão semestral do mapa de riscos vencida desde ${formatarData(`${r.data}T12:00:00`)}.`
            : `Registro das operações: ${r.titulo} sem revisão há mais de 12 meses.`,
      href: r.href,
    });
  }
  const relatos = incidentes.filter((i) => !i.tipo && i.situacao !== "encerrado").length;
  if (relatos) pontos.unshift({ texto: `${relatos} ${relatos === 1 ? "relato aguarda" : "relatos aguardam"} classificação do encarregado.`, href: "incidentes?aba=triagem" });
  const anpd = incidentes.filter((i) => prazoComunicacao(i));
  if (anpd.length) pontos.unshift({ texto: `${anpd.length === 1 ? "Incidente com comunicação à ANPD em aberto" : `${anpd.length} incidentes com comunicação à ANPD em aberto`} (3 dias úteis do conhecimento).`, href: anpd.length === 1 ? `incidentes/${anpd[0].id}` : "incidentes" });
  const base = `/c/${cliente.id}`;

  return (
    <>
      <Cabecalho
        titulo={cliente.nome}
        descricao={
          <>
            {cliente.razao_social}
            {cliente.cnpj && <span className="font-mono text-[12.5px]"> · {cliente.cnpj}</span>}
            {cliente.setor && <> · {cliente.setor}</>}
          </>
        }
        acoes={<Etiqueta tom="info">{ROTULOS.situacaoCliente[cliente.situacao]}</Etiqueta>}
      />

      <div className="mb-9 flex flex-wrap gap-y-4">
        <Indicador
          valor={maturidade === null ? "—" : `${maturidade}%`}
          rotulo={maturidade === null ? "sem diagnóstico" : "maturidade (último diagnóstico)"}
          href={ultimoDiagnostico ? `${base}/diagnosticos/${ultimoDiagnostico.id}` : `${base}/diagnosticos`}
        />
        <Indicador valor={processos.length} rotulo="processos mapeados" href={`${base}/inventario`} />
        <Indicador valor={processos.filter((p) => p.dados_sensiveis).length} rotulo="com dados sensíveis" />
        <Indicador valor={abertas.length} rotulo="requerimentos abertos" href={`${base}/titulares`} tom={abertas.some((s) => diasAte(s.prazo_em) <= 3) ? "perigo" : undefined} />
        <Indicador valor={incidentes.filter((i) => i.situacao !== "encerrado").length} rotulo="incidentes e não conformidades abertos" href={`${base}/incidentes`} />
        <Indicador valor={`${pct}%`} rotulo={`do plano concluído (${concluidas}/${acoes.length})`} href={`${base}/plano`} />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Secao titulo="Pontos de atenção">
          <div className="painel">
            {pontos.length === 0 ? (
              <Vazio>Nenhum ponto de atenção encontrado no inventário.</Vazio>
            ) : (
              <ul className="divide-y divide-linha">
                {pontos.map((p, i) => (
                  <li key={i} className="flex gap-3 px-4 py-2.5 text-[13.5px]">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-alerta" />
                    {p.href ? (
                      <Link href={`${base}/${p.href}`} className="hover:underline">
                        {p.texto}
                      </Link>
                    ) : (
                      <span>{p.texto}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Secao>

        <Secao titulo="Próximas ações" acao={<Link href={`${base}/plano`} className="text-[13px] text-tinta-3 hover:text-tinta">plano completo</Link>}>
          <div className="painel overflow-hidden">
            {proximasAcoes.length === 0 ? (
              <Vazio>Nenhuma ação pendente.</Vazio>
            ) : (
              <table className="tabela">
                <tbody>
                  {proximasAcoes.map((a) => (
                    <tr key={a.id}>
                      <td>
                        {a.titulo}
                        <div className="text-[12px] text-tinta-3">{a.responsavel ?? "Sem responsável"}</div>
                      </td>
                      <td className="w-[130px] text-right">
                        <Prazo data={a.prazo} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Secao>
      </div>

      <Secao titulo="Encarregado e canal do titular">
        <div className="painel grid gap-4 px-4 py-3 text-[13.5px] sm:grid-cols-3">
          <div>
            <div className="rotulo">Encarregado</div>
            <div className="mt-1">{cliente.encarregado_nome ?? <span className="text-alerta">Não nomeado</span>}</div>
          </div>
          <div>
            <div className="rotulo">Contato público</div>
            <div className="mt-1">{cliente.encarregado_email ?? "—"}</div>
          </div>
          <div>
            <div className="rotulo">Portal do titular</div>
            <a href={`/portal/${cliente.slug}`} target="_blank" className="link mt-1 inline-block font-mono text-[12.5px]">
              /portal/{cliente.slug}
            </a>
          </div>
        </div>
      </Secao>
    </>
  );
}
