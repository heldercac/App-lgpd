import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Download, ExternalLink, Pencil, Sheet } from "lucide-react";
import { excluirSite, registrarRevisaoCookies } from "@/app/(app)/acoes-cookies";
import { BotaoExcluir } from "@/componentes/inventario";
import { Cabecalho, Etiqueta, Indicador, Secao, Vazio } from "@/componentes/ui";
import {
  ACOES_CONSENTIMENTO,
  CATEGORIAS_COOKIE,
  OPCIONAIS,
  SITUACOES_SITE,
  br,
  categoriasEmUso,
  pendenciasSite,
  resumirConsentimentos,
  situacaoSite,
  somarDias,
} from "@/lib/cookies";
import { listarConsentimentos, ultimosRegistros } from "@/lib/dados/cookies";
import { sitesCookies } from "@/lib/dados/inventario";
import { diaDe } from "@/lib/relatorio-mensal";
import { origemDe } from "@/app/cookies/origem";
import { carregarCliente } from "../../carregar";

export const metadata = { title: "Site · cookies" };

const hora = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default async function SiteCookiesPagina({ params }: PageProps<"/c/[cliente]/cookies/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const s = await sitesCookies.obter(id);
  if (!s || s.cliente_id !== cliente.id) notFound();
  const hoje = diaDe(new Date());
  const [registros, ultimos, origem] = await Promise.all([listarConsentimentos(cliente.id, somarDias(hoje, -90), s.id), ultimosRegistros(cliente.id), headers().then(origemDe)]);
  const ultimo = ultimos.get(s.id) ?? null;
  const base = `/c/${cliente.id}/cookies`;
  const sit = SITUACOES_SITE[situacaoSite(s, ultimo, hoje)];
  const faltam = pendenciasSite(s, ultimo, hoje);
  const r = resumirConsentimentos(registros);
  const pct = (n: number) => (r.total ? `${Math.round((n / r.total) * 100)}%` : "—");
  const script = `<script src="${origem}/cookies/${s.chave}/banner.js"></script>`;
  const exemplo = `<!-- antes: <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script> -->
<script type="text/plain" data-categoria="estatisticas" async src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>`;

  return (
    <>
      <Cabecalho
        titulo={s.nome}
        descricao={`${s.dominio || "Domínio não informado"} · versão ${s.versao} do banner · ${s.cookies.length} ${s.cookies.length === 1 ? "cookie" : "cookies"}`}
        voltar={{ href: base, rotulo: "Cookies e consentimento" }}
        acoes={
          <>
            <Link href={`${base}/${s.id}/editar`} className="botao-secundario">
              <Pencil size={14} /> Editar
            </Link>
            <a href={`${base}/${s.id}/docx`} className="botao-secundario">
              <Download size={14} /> Política em Word
            </a>
            <a href={`${base}/${s.id}/xlsx`} className="botao-secundario">
              <Sheet size={14} /> Registros em Excel
            </a>
            <a href={`/cookies/${s.chave}`} target="_blank" rel="noreferrer" className="botao-secundario">
              <ExternalLink size={14} /> Política publicada
            </a>
            {!ultimo && <BotaoExcluir acao={excluirSite} id={s.id} clienteId={cliente.id} oque="este site" />}
          </>
        }
      />

      <div className="mb-8 grid gap-4 xl:grid-cols-2">
        <div className="space-y-4">
          <div className="painel flex flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 text-[13.5px]">
            <div>
              <div className="rotulo mb-1">Situação</div>
              <Etiqueta tom={sit.tom}>{sit.rotulo}</Etiqueta>
            </div>
            <div>
              <div className="rotulo mb-1">Última escolha</div>
              {ultimo ? hora.format(new Date(ultimo)) : "—"}
            </div>
            <div>
              <div className="rotulo mb-1">Revisão dos cookies</div>
              {s.revisado_em ? `${br(s.revisado_em)} · próxima ${br(s.proxima_revisao)}` : "Nunca revisada"}
            </div>
            <form action={registrarRevisaoCookies} className="ml-auto">
              <input type="hidden" name="id" value={s.id} />
              <input type="hidden" name="cliente_id" value={cliente.id} />
              <button className="botao-secundario" title="Confirme antes, no site, que a lista de cookies está completa">Registrar revisão</button>
            </form>
          </div>
          {faltam.length > 0 && (
            <div className="painel px-5 py-4">
              <h2 className="mb-2 text-[13.5px] font-semibold">Pendências</h2>
              <ul className="list-disc space-y-1 pl-5 text-[13px] text-tinta-2">
                {faltam.map((x) => (
                  <li key={x}>
                    {x}
                    {x.includes("art. 33") && (
                      <>
                        {" "}
                        <Link href={`/c/${cliente.id}/transferencias`} className="link">Abrir transferências</Link>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {ultimo && <p className="text-[12.5px] text-tinta-3">Com registros de consentimento, o site não pode ser excluído: eles são a prova do consentimento (art. 8º, § 2º). Para parar, desligue o banner na edição.</p>}
        </div>
        <div className="painel overflow-hidden">
          <div className="border-b border-linha px-5 py-2.5 text-[13px] font-semibold">Prévia do banner</div>
          <iframe src={`/cookies/${s.chave}/previa`} title="Prévia do banner" className="h-[380px] w-full bg-white" />
        </div>
      </div>

      <Secao titulo="Instalação no site">
        <div className="painel space-y-4 px-5 py-4 text-[13.5px]">
          <div>
            <p className="mb-2">
              <strong>1.</strong> Cole no <code>&lt;head&gt;</code> de todas as páginas, antes dos outros scripts:
            </p>
            <pre className="overflow-x-auto rounded-campo bg-papel px-3 py-2 text-[12.5px]">{script}</pre>
          </div>
          <div>
            <p className="mb-2">
              <strong>2.</strong> Nos scripts que gravam cookies não necessários, troque o tipo para <code>text/plain</code> e diga a categoria (
              {OPCIONAIS.map((c) => <code key={c} className="mx-0.5">{c}</code>)}). Eles só rodam depois da permissão:
            </p>
            <pre className="overflow-x-auto rounded-campo bg-papel px-3 py-2 text-[12.5px]">{exemplo}</pre>
          </div>
          <p>
            <strong>3.</strong> No rodapé do site, um link para mudar a escolha a qualquer momento:{" "}
            <code>{`<a href="#" onclick="ConsentimentoCookies.abrir();return false">Preferências de cookies</a>`}</code>. O banner também deixa um botão
            “Cookies” no canto da tela.
          </p>
          <p className="text-tinta-3">
            Se o site usa o Google Tag Manager com o modo de consentimento, o banner atualiza as permissões (<code>analytics_storage</code>,{" "}
            <code>ad_storage</code> e as demais) a cada escolha. Os registros guardam um identificador aleatório do navegador, a versão do banner, as
            categorias, a página e o navegador resumido, sem endereço IP.
          </p>
        </div>
      </Secao>

      <Secao titulo="Escolhas dos visitantes · últimos 90 dias">
        <div className="painel mb-4 grid grid-cols-2 gap-y-4 px-5 py-4 md:grid-cols-4">
          <Indicador valor={r.total} rotulo="Escolhas registradas" />
          <Indicador valor={pct(r.porAcao.aceitar_todos)} rotulo="Aceitaram todos" />
          <Indicador valor={pct(r.porAcao.rejeitar)} rotulo="Rejeitaram os não necessários" />
          <Indicador valor={pct(r.porAcao.personalizar)} rotulo="Escolheram por categoria" />
        </div>
        {r.total > 0 && (
          <div className="painel mb-4 space-y-2 px-5 py-4 text-[13px]">
            <div className="rotulo mb-1">Permissão por categoria</div>
            {OPCIONAIS.filter((c) => categoriasEmUso(s).includes(c)).map((c) => (
              <div key={c} className="flex items-center gap-3">
                <span className="w-28">{CATEGORIAS_COOKIE[c].rotulo}</span>
                <div className="h-2 flex-1 rounded bg-papel">
                  <div className="h-2 rounded bg-marca" style={{ width: `${r.aceite[c] ?? 0}%` }} />
                </div>
                <span className="w-10 text-right tabular-nums">{r.aceite[c]}%</span>
              </div>
            ))}
          </div>
        )}
        <div className="painel overflow-x-auto">
          {registros.length === 0 ? (
            <Vazio>Nenhuma escolha registrada nos últimos 90 dias.</Vazio>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Escolha</th>
                  <th>Categorias permitidas</th>
                  <th>Página</th>
                  <th>Navegador</th>
                  <th>Identificador</th>
                  <th>Versão</th>
                </tr>
              </thead>
              <tbody>
                {registros.slice(0, 15).map((x) => (
                  <tr key={x.id}>
                    <td className="whitespace-nowrap">{hora.format(new Date(x.registrado_em))}</td>
                    <td>
                      <Etiqueta tom={ACOES_CONSENTIMENTO[x.acao].tom}>{ACOES_CONSENTIMENTO[x.acao].rotulo}</Etiqueta>
                    </td>
                    <td className="text-[13px]">{OPCIONAIS.filter((c) => x.escolhas[c]).map((c) => CATEGORIAS_COOKIE[c].rotulo).join(", ") || "Só necessários"}</td>
                    <td className="text-[13px]">{x.pagina ?? "—"}</td>
                    <td className="text-[13px]">{x.navegador ?? "—"}</td>
                    <td className="font-mono text-[12px] text-tinta-3">{x.identificador.slice(0, 8)}…</td>
                    <td>{x.versao}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {registros.length > 15 && <p className="mt-2 text-[12.5px] text-tinta-3">Mostrando as 15 mais recentes. A planilha traz todas.</p>}
      </Secao>

      <Secao titulo="Cookies do site">
        <div className="painel overflow-x-auto">
          {s.cookies.length === 0 ? (
            <Vazio>Nenhum cookie cadastrado.</Vazio>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th>Cookie</th>
                  <th>Categoria</th>
                  <th>Fornecedor</th>
                  <th>Duração</th>
                  <th>Finalidade</th>
                </tr>
              </thead>
              <tbody>
                {categoriasEmUso(s).flatMap((cat) =>
                  s.cookies
                    .filter((k) => k.categoria === cat)
                    .map((k) => (
                      <tr key={k.nome}>
                        <td className="font-mono text-[12.5px]">{k.nome}</td>
                        <td>
                          <Etiqueta tom={CATEGORIAS_COOKIE[cat].tom}>{CATEGORIAS_COOKIE[cat].rotulo}</Etiqueta>
                        </td>
                        <td className="text-[13px]">
                          {k.fornecedor ?? <span className="text-perigo">falta</span>}
                          {k.terceiro && <span className="text-tinta-3"> · terceiro</span>}
                          {k.pais && !/brasil/i.test(k.pais) && <span className="text-tinta-3"> · {k.pais}</span>}
                        </td>
                        <td className="text-[13px]">{k.duracao ?? <span className="text-perigo">falta</span>}</td>
                        <td className="max-w-[340px] text-[13px]">{k.finalidade ?? <span className="text-perigo">falta</span>}</td>
                      </tr>
                    )),
                )}
              </tbody>
            </table>
          )}
        </div>
      </Secao>
    </>
  );
}
