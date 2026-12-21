import { notFound } from "next/navigation";
import { salvarSite } from "@/app/(app)/acoes-cookies";
import { Formulario } from "@/componentes/formulario";
import { Cabecalho, Campo } from "@/componentes/ui";
import { CATEGORIAS_COOKIE, ORDEM_CATEGORIAS, POSICOES_BANNER, escreverCookies } from "@/lib/cookies";
import { sitesCookies } from "@/lib/dados/inventario";
import { carregarCliente } from "../../../carregar";

export const metadata = { title: "Editar site" };

export default async function EditarSite({ params }: PageProps<"/c/[cliente]/cookies/[id]/editar">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const s = await sitesCookies.obter(id);
  if (!s || s.cliente_id !== cliente.id) notFound();
  const voltar = `/c/${cliente.id}/cookies/${s.id}`;
  return (
    <>
      <Cabecalho titulo={s.dominio || "Novo site"} descricao="Domínio, texto do banner e lista de cookies." voltar={{ href: voltar, rotulo: "Site" }} />
      <div className="max-w-4xl">
        <Formulario acao={salvarSite} cancelar={voltar}>
          <input type="hidden" name="id" value={s.id} />
          <input type="hidden" name="cliente_id" value={cliente.id} />
          <section className="space-y-4">
            <h2 className="text-[14.5px] font-semibold">Site</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Campo rotulo="Domínio" ajuda="Só as escolhas enviadas deste domínio (e subdomínios) são registradas.">
                <input name="dominio" defaultValue={s.dominio} required placeholder="www.empresa.com.br" className="campo" />
              </Campo>
              <Campo rotulo="Nome">
                <input name="nome" defaultValue={s.nome} placeholder="Site institucional" className="campo" />
              </Campo>
            </div>
            <label className="flex items-center gap-2 text-[13.5px]">
              <input type="checkbox" name="ativo" defaultChecked={s.ativo} /> Banner ligado
            </label>
          </section>

          <section className="space-y-4 border-t border-linha pt-5">
            <h2 className="text-[14.5px] font-semibold">Banner</h2>
            <Campo rotulo="Título">
              <input name="titulo" defaultValue={s.banner.titulo} maxLength={80} className="campo" />
            </Campo>
            <Campo rotulo="Texto" ajuda="Diga em poucas linhas para que os cookies servem. Os botões Aceitar todos, Rejeitar não necessários e Escolher por categoria entram sempre, com o mesmo destaque para aceitar e rejeitar.">
              <textarea name="texto" defaultValue={s.banner.texto} rows={4} maxLength={700} className="campo" />
            </Campo>
            <div className="grid gap-4 md:grid-cols-3">
              <Campo rotulo="Posição">
                <select name="posicao" defaultValue={s.banner.posicao} className="campo">
                  {Object.entries(POSICOES_BANNER).map(([v, r]) => (
                    <option key={v} value={v}>{r}</option>
                  ))}
                </select>
              </Campo>
              <Campo rotulo="Cor dos botões">
                <input type="color" name="cor" defaultValue={s.banner.cor} className="campo h-[38px] p-1" />
              </Campo>
              <Campo rotulo="Política de cookies do site" ajuda="Em branco, o banner aponta para a política gerada pelo sistema.">
                <input name="politica_url" defaultValue={s.banner.politica_url ?? ""} placeholder="https://" className="campo" />
              </Campo>
            </div>
          </section>

          <section className="space-y-3 border-t border-linha pt-5">
            <h2 className="text-[14.5px] font-semibold">Cookies</h2>
            <p className="ajuda">
              Um cookie por linha: <code>nome; fornecedor; categoria; duração; finalidade; terceiro (sim/não); país</code>. Só o nome é obrigatório: cookies
              conhecidos (Google Analytics, Meta, Hotjar, Clarity, RD Station, HubSpot, YouTube, Cloudflare e outros) são preenchidos sozinhos. Use * no fim
              do nome para cookies com sufixo variável. Categorias: {ORDEM_CATEGORIAS.map((c) => CATEGORIAS_COOKIE[c].rotulo.toLowerCase()).join(", ")}. Para
              descobrir os cookies, abra o site numa janela anônima, aceite tudo e veja em Ferramentas do desenvolvedor › Aplicativo › Cookies.
            </p>
            <textarea name="cookies" defaultValue={escreverCookies(s.cookies)} rows={12} className="campo font-mono text-[12.5px]" spellCheck={false} />
            <p className="ajuda">Ao incluir, retirar ou mudar a categoria de um cookie, a versão do banner sobe e os visitantes são consultados de novo.</p>
          </section>
        </Formulario>
      </div>
    </>
  );
}
