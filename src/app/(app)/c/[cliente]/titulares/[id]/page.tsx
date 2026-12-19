import { notFound } from "next/navigation";
import { Cabecalho, Etiqueta, Prazo } from "@/componentes/ui";
import { obterSolicitacao } from "@/lib/dados";
import { ROTULOS, formatarData } from "@/lib/lgpd";
import { responderSolicitacao } from "@/app/(app)/acoes";
import { carregarCliente } from "../../carregar";
import { TOM_SOLICITACAO } from "../tons";

export const metadata = { title: "Requerimento" };

function Linha({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-3 border-b border-linha py-2 text-[13.5px] last:border-0">
      <dt className="text-tinta-3">{rotulo}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default async function Solicitacao({ params }: PageProps<"/c/[cliente]/titulares/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const s = await obterSolicitacao(id);
  if (!s || s.cliente_id !== cliente.id) notFound();
  const encerrada = s.situacao === "respondida" || s.situacao === "indeferida";

  return (
    <>
      <Cabecalho
        titulo={`Protocolo ${s.protocolo}`}
        descricao={s.tipo}
        voltar={{ href: `/c/${cliente.id}/titulares`, rotulo: "Requerimentos" }}
        acoes={<Etiqueta tom={TOM_SOLICITACAO[s.situacao]}>{ROTULOS.situacaoSolicitacao[s.situacao]}</Etiqueta>}
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <dl className="painel px-4 py-1">
            <Linha rotulo="Titular">{s.titular_nome}</Linha>
            <Linha rotulo="E-mail"><a href={`mailto:${s.titular_email}`} className="link">{s.titular_email}</a></Linha>
            <Linha rotulo="Canal">{s.canal}</Linha>
            <Linha rotulo="Recebida em">{formatarData(s.recebida_em)}</Linha>
            <Linha rotulo="Prazo">
              {formatarData(s.prazo_em)} · <Prazo data={s.prazo_em} encerrado={encerrada} />
            </Linha>
            {s.respondida_em && <Linha rotulo="Encerrada em">{formatarData(s.respondida_em)}</Linha>}
          </dl>

          <h2 className="mb-2 mt-6 text-[15px] font-semibold">Pedido</h2>
          <p className="painel whitespace-pre-wrap px-4 py-3 text-[13.5px] text-tinta-2">{s.descricao || "Sem detalhes informados."}</p>
        </div>

        <form action={responderSolicitacao} className="painel h-fit space-y-4 p-4">
          <input type="hidden" name="id" value={s.id} />
          <input type="hidden" name="cliente_id" value={cliente.id} />
          <h2 className="text-[15px] font-semibold">Tratamento</h2>
          <label className="block">
            <span className="legenda">Situação</span>
            <select name="situacao" defaultValue={s.situacao} className="campo">
              {Object.entries(ROTULOS.situacaoSolicitacao).map(([v, r]) => (
                <option key={v} value={v}>{r}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="legenda">Resposta ao titular / registro interno</span>
            <textarea name="resposta" defaultValue={s.resposta ?? ""} rows={6} className="campo" />
            <span className="ajuda">Em caso de indeferimento, informe o motivo (art. 18, § 4º).</span>
          </label>
          <button className="botao">Salvar</button>
        </form>
      </div>
    </>
  );
}
