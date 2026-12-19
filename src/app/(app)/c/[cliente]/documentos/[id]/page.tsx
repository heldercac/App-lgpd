import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, Pencil } from "lucide-react";
import { aprovarDocumento, confirmarRevisao, enviarParaRevisao, excluirDocumento, voltarParaRascunho } from "@/app/(app)/acoes-documentos";
import { Imprimir } from "@/componentes/botoes-cliente";
import { TextoDocumento } from "@/componentes/documento";
import { Formulario } from "@/componentes/formulario";
import { Cabecalho, Campo, Etiqueta } from "@/componentes/ui";
import { documentos } from "@/lib/dados/inventario";
import { modeloDocumento } from "@/lib/documentos/modelos";
import { pendencias } from "@/lib/documentos/texto";
import { formatarData } from "@/lib/lgpd";
import { carregarCliente } from "../../carregar";
import { ROTULO_SITUACAO_DOC, TOM_SITUACAO_DOC, diasParaRevisao } from "../situacao";

export const metadata = { title: "Documento" };

export default async function DocumentoPagina({ params, searchParams }: PageProps<"/c/[cliente]/documentos/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const { versao: v } = await searchParams;
  const doc = await documentos.obter(id);
  if (!doc || doc.cliente_id !== cliente.id) notFound();
  const modelo = modeloDocumento(doc.modelo);
  const antiga = v ? doc.versoes.find((x) => String(x.versao) === String(v)) : undefined;
  const conteudo = antiga?.conteudo ?? doc.conteudo;
  const faltam = pendencias(doc.conteudo);
  const dias = diasParaRevisao(doc);
  const base = `/c/${cliente.id}/documentos/${doc.id}`;
  const ocultos = (
    <>
      <input type="hidden" name="cliente_id" value={cliente.id} />
      <input type="hidden" name="id" value={doc.id} />
    </>
  );

  return (
    <>
      <div className="print:hidden">
        <Cabecalho
          titulo={doc.titulo}
          descricao={[doc.codigo, modelo && `LGPD ${modelo.referencia}`].filter(Boolean).join(" · ") || undefined}
          voltar={{ href: `/c/${cliente.id}/documentos`, rotulo: "Documentos" }}
          acoes={
            <>
              <Link href={`${base}/editar`} className="botao-secundario">
                <Pencil size={14} /> Editar
              </Link>
              <a href={`${base}/docx${antiga ? `?versao=${antiga.versao}` : ""}`} className="botao-secundario">
                <Download size={14} /> Word
              </a>
              <Imprimir />
            </>
          }
        />
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_300px] print:block">
        <div>
          {antiga && (
            <p className="mb-3 rounded-campo border border-info/20 bg-info-fundo px-3 py-2 text-[13px] text-info print:hidden">
              Você está vendo a versão {antiga.versao}, aprovada em {formatarData(antiga.aprovado_em)}.{" "}
              <Link href={base} className="underline">
                Ver a versão atual
              </Link>
            </p>
          )}
          <article className="painel mx-auto max-w-3xl px-10 py-10 print:max-w-none print:border-0 print:p-0 print:shadow-none">
            <TextoDocumento conteudo={conteudo} />
            <p className="mt-10 border-t border-linha pt-3 text-[11.5px] text-tinta-3">
              {[doc.codigo, antiga ? `Versão ${antiga.versao}` : doc.versao > 0 ? `Versão ${doc.versao}${doc.situacao !== "aprovado" ? " (alterações em rascunho)" : ""}` : "Minuta", cliente.razao_social].filter(Boolean).join(" · ")}
            </p>
          </article>
        </div>

        <aside className="space-y-5 text-[13px] print:hidden">
          <div className="painel space-y-3 p-4">
            <div className="flex items-center justify-between">
              <Etiqueta tom={TOM_SITUACAO_DOC[doc.situacao]}>{ROTULO_SITUACAO_DOC[doc.situacao]}</Etiqueta>
              <span className="text-tinta-3">{doc.versao === 0 ? "Nunca aprovado" : doc.situacao === "aprovado" ? `Versão ${doc.versao}` : `Versão ${doc.versao + 1} · v${doc.versao} vigente`}</span>
            </div>
            {doc.aprovado_em && (
              <p className="text-tinta-2">
                Última aprovação em {formatarData(doc.aprovado_em)} por {doc.aprovado_por}.
              </p>
            )}
            {dias !== null && (
              <p className={dias < 0 ? "text-perigo" : dias <= 30 ? "text-alerta" : "text-tinta-2"}>
                {dias < 0 ? `Revisão vencida há ${-dias} dias` : `Próxima revisão em ${formatarData(doc.proxima_revisao)}`}.
              </p>
            )}
            {faltam.length > 0 && (
              <div className="rounded-campo border border-alerta/25 bg-alerta-fundo px-3 py-2 text-alerta">
                <div className="mb-1 font-medium">{faltam.length} {faltam.length === 1 ? "campo" : "campos"} a preencher</div>
                <ul className="list-disc space-y-0.5 pl-4">
                  {faltam.slice(0, 8).map((p) => (
                    <li key={p}>{p.length > 90 ? `${p.slice(0, 90)}…` : p}</li>
                  ))}
                </ul>
              </div>
            )}

            {doc.situacao === "rascunho" && (
              <form action={enviarParaRevisao}>
                {ocultos}
                <button className="botao w-full justify-center">Enviar para revisão</button>
              </form>
            )}
            {doc.situacao === "aprovado" && dias !== null && dias <= 30 && (
              <form action={confirmarRevisao}>
                {ocultos}
                <button className="botao-secundario w-full justify-center">Revisado, sem alterações</button>
                <p className="ajuda">Renova o prazo de revisão mantendo a versão {doc.versao}. Se precisar mudar o texto, use Editar.</p>
              </form>
            )}
          </div>

          {doc.situacao === "em_revisao" && (
            <div className="painel p-4">
              <h2 className="mb-3 font-semibold">Aprovar versão {doc.versao + 1}</h2>
              {faltam.length > 0 && <p className="mb-3 text-alerta">Ainda há campos a preencher no texto.</p>}
              <Formulario acao={aprovarDocumento} rotulo="Aprovar">
                {ocultos}
                <Campo rotulo="Aprovado por" ajuda="Nome e cargo, ex.: Diretor-presidente.">
                  <input name="aprovado_por" className="campo" required />
                </Campo>
                <Campo rotulo="Data da aprovação">
                  <input type="date" name="aprovado_em" className="campo" defaultValue={new Date().toISOString().slice(0, 10)} required />
                </Campo>
                <Campo rotulo="Revisar a cada">
                  <select name="revisao_meses" className="campo" defaultValue={String(modelo?.revisaoMeses ?? 12)}>
                    {[6, 12, 24, 36].map((m) => (
                      <option key={m} value={m}>
                        {m} meses
                      </option>
                    ))}
                  </select>
                </Campo>
                <Campo rotulo="O que mudou" ajuda="Vai para o histórico de versões.">
                  <textarea name="alteracoes" rows={2} className="campo" defaultValue={doc.versao === 0 ? "Emissão inicial." : ""} />
                </Campo>
              </Formulario>
              <form action={voltarParaRascunho} className="mt-2">
                {ocultos}
                <button className="text-[12.5px] text-tinta-2 underline hover:text-tinta">Devolver para rascunho</button>
              </form>
            </div>
          )}

          <div className="painel p-4">
            <h2 className="mb-2 font-semibold">Histórico de versões</h2>
            {doc.versoes.length === 0 ? (
              <p className="text-tinta-3">Nenhuma versão aprovada ainda.</p>
            ) : (
              <ol className="space-y-2.5">
                {[...doc.versoes].reverse().map((x) => (
                  <li key={x.versao}>
                    <Link href={`${base}?versao=${x.versao}`} className="font-medium hover:underline">
                      Versão {x.versao}
                    </Link>
                    <span className="text-tinta-3"> · {formatarData(x.aprovado_em)}</span>
                    <div className="text-tinta-2">{x.aprovado_por}</div>
                    {x.alteracoes && <div className="text-tinta-3">{x.alteracoes}</div>}
                  </li>
                ))}
              </ol>
            )}
          </div>

          <form action={excluirDocumento}>
            {ocultos}
            <button className="text-[12.5px] text-perigo hover:underline">Excluir documento</button>
          </form>
        </aside>
      </div>
    </>
  );
}
