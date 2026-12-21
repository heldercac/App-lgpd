import Link from "next/link";
import { Plus } from "lucide-react";
import { criarSite } from "@/app/(app)/acoes-cookies";
import { Cabecalho, Etiqueta, Indicador, Secao, Vazio } from "@/componentes/ui";
import { SITUACOES_SITE, br, resumirConsentimentos, situacaoSite, somarDias } from "@/lib/cookies";
import { listarConsentimentos, ultimosRegistros } from "@/lib/dados/cookies";
import { sitesCookies } from "@/lib/dados/inventario";
import { diaDe } from "@/lib/relatorio-mensal";
import { carregarCliente } from "../carregar";

export const metadata = { title: "Cookies e consentimento" };

export default async function Cookies({ params }: PageProps<"/c/[cliente]/cookies">) {
  const cliente = await carregarCliente(params);
  const hoje = diaDe(new Date());
  const desde = somarDias(hoje, -30);
  const [sites, ultimos, registros] = await Promise.all([sitesCookies.listar(cliente.id), ultimosRegistros(cliente.id), listarConsentimentos(cliente.id, desde)]);
  const base = `/c/${cliente.id}/cookies`;
  const r = resumirConsentimentos(registros);
  const pct = (n: number) => (r.total ? `${Math.round((n / r.total) * 100)}%` : "—");
  const comProblema = sites.filter((s) => !["em_dia", "inativo"].includes(situacaoSite(s, ultimos.get(s.id) ?? null, hoje))).length;

  return (
    <>
      <Cabecalho
        titulo="Cookies e consentimento"
        descricao="Banner de consentimento para os sites do cliente, com a lista de cookies por categoria, a política de cookies e o registro de cada escolha dos visitantes. Cookies não necessários só funcionam com consentimento (arts. 7º, I, e 8º), que pode ser revogado a qualquer momento (art. 8º, § 5º)."
        acoes={
          <form action={criarSite}>
            <input type="hidden" name="cliente_id" value={cliente.id} />
            <button className="botao">
              <Plus size={15} /> Novo site
            </button>
          </form>
        }
      />

      <div className="painel mb-6 grid grid-cols-2 gap-y-4 px-5 py-4 md:grid-cols-4">
        <Indicador valor={sites.length} rotulo="Sites com banner" />
        <Indicador valor={r.total} rotulo="Escolhas nos últimos 30 dias" />
        <Indicador valor={pct(r.porAcao.rejeitar)} rotulo="Rejeitaram os não necessários" />
        <Indicador valor={comProblema} rotulo="Sites com pendências" tom={comProblema ? "alerta" : undefined} />
      </div>

      <Secao titulo="Sites">
        <div className="painel overflow-x-auto">
          {sites.length === 0 ? (
            <Vazio>Nenhum site cadastrado. Cadastre o site do cliente para gerar o banner e a política de cookies.</Vazio>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th>Site</th>
                  <th>Cookies</th>
                  <th>Versão</th>
                  <th>Última escolha</th>
                  <th>Próxima revisão</th>
                  <th>Situação</th>
                </tr>
              </thead>
              <tbody>
                {sites.map((s) => {
                  const sit = SITUACOES_SITE[situacaoSite(s, ultimos.get(s.id) ?? null, hoje)];
                  return (
                    <tr key={s.id}>
                      <td>
                        <Link href={`${base}/${s.id}`} className="font-medium hover:underline">{s.nome}</Link>
                        <div className="text-[12px] text-tinta-3">{s.dominio || "domínio não informado"}</div>
                      </td>
                      <td>{s.cookies.length}</td>
                      <td>{s.versao}</td>
                      <td>{br(ultimos.get(s.id) ?? null)}</td>
                      <td>{br(s.proxima_revisao)}</td>
                      <td>
                        <Etiqueta tom={sit.tom}>{sit.rotulo}</Etiqueta>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Secao>
    </>
  );
}
