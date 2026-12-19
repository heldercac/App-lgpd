import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { Cabecalho, Etiqueta, Vazio } from "@/componentes/ui";
import { documentos } from "@/lib/dados/inventario";
import { MODELOS_DOCUMENTO, modeloDocumento } from "@/lib/documentos/modelos";
import { pendencias } from "@/lib/documentos/texto";
import { formatarData } from "@/lib/lgpd";
import { carregarCliente } from "../carregar";
import { ROTULO_SITUACAO_DOC, TOM_SITUACAO_DOC, diasParaRevisao } from "./situacao";

export const metadata = { title: "Documentos" };

const CATEGORIAS = ["Políticas", "Termos e acordos", "Governança"] as const;

export default async function Documentos({ params }: PageProps<"/c/[cliente]/documentos">) {
  const cliente = await carregarCliente(params);
  const lista = await documentos.listar(cliente.id);
  const base = `/c/${cliente.id}/documentos`;

  return (
    <>
      <Cabecalho
        titulo="Documentos"
        descricao="Políticas, termos e documentos do programa de governança em privacidade (art. 50), com versão, aprovação e revisão periódica."
      />

      <div className="painel mb-10 overflow-x-auto">
        {lista.length === 0 ? (
          <Vazio>Nenhum documento ainda. Gere o primeiro a partir de um dos modelos abaixo.</Vazio>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th>Documento</th>
                <th>Situação</th>
                <th>Versão</th>
                <th>Aprovado em</th>
                <th>Próxima revisão</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((d) => {
                const dias = diasParaRevisao(d);
                const n = pendencias(d.conteudo).length;
                return (
                  <tr key={d.id}>
                    <td className="max-w-[380px]">
                      <Link href={`${base}/${d.id}`} className="font-medium hover:underline">
                        {d.titulo}
                      </Link>
                      <div className="text-[12px] text-tinta-3">
                        {[d.codigo, modeloDocumento(d.modelo)?.referencia && `LGPD ${modeloDocumento(d.modelo)!.referencia}`].filter(Boolean).join(" · ")}
                        {n > 0 && <span className="ml-2 text-alerta">{n} {n === 1 ? "campo" : "campos"} a preencher</span>}
                      </div>
                    </td>
                    <td>
                      <Etiqueta tom={TOM_SITUACAO_DOC[d.situacao]}>{ROTULO_SITUACAO_DOC[d.situacao]}</Etiqueta>
                    </td>
                    <td className="font-mono text-tinta-2">{d.versao > 0 ? d.versao : "—"}</td>
                    <td className="text-tinta-2">{d.aprovado_em ? formatarData(d.aprovado_em) : "—"}</td>
                    <td>
                      {dias === null ? (
                        <span className="text-tinta-3">—</span>
                      ) : dias < 0 ? (
                        <span className="text-perigo">Vencida há {-dias} dias</span>
                      ) : (
                        <span className={dias <= 30 ? "text-alerta" : "text-tinta-2"}>{formatarData(d.proxima_revisao)}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <h2 className="mb-1 text-[15px] font-semibold">Modelos</h2>
      <p className="mb-4 text-[13px] text-tinta-2">
        Minutas para revisão jurídica. Os modelos marcados com “registro” são montados com os dados do registro das operações deste cliente.
      </p>
      <div className="space-y-6">
        {CATEGORIAS.map((cat) => (
          <div key={cat}>
            <h3 className="rotulo mb-2">{cat}</h3>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {MODELOS_DOCUMENTO.filter((m) => m.categoria === cat).map((m) => {
                const existentes = lista.filter((d) => d.modelo === m.id).length;
                return (
                  <Link key={m.id} href={`${base}/novo?modelo=${m.id}`} className="painel group flex flex-col p-4 hover:border-marca">
                    <div className="mb-1 flex items-start justify-between gap-3">
                      <span className="font-medium group-hover:text-marca">{m.nome}</span>
                      <FilePlus2 size={16} className="mt-0.5 shrink-0 text-tinta-3 group-hover:text-marca" />
                    </div>
                    <p className="mb-3 flex-1 text-[13px] text-tinta-2">{m.descricao}</p>
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-tinta-3">
                      <span>LGPD {m.referencia}</span>
                      {m.usaRegistro && <Etiqueta tom="info">registro</Etiqueta>}
                      {existentes > 0 && <span>· {existentes} já gerado{existentes > 1 ? "s" : ""}</span>}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
