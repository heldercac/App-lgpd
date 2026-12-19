import Link from "next/link";
import { Plus } from "lucide-react";
import { Cabecalho, Etiqueta, Prazo, Vazio, tomRisco } from "@/componentes/ui";
import { listarIncidentes } from "@/lib/dados";
import { ROTULOS, formatarData, prazoAnpd } from "@/lib/lgpd";
import { atualizarIncidente } from "@/app/(app)/acoes";
import { carregarCliente } from "../carregar";

export const metadata = { title: "Incidentes de segurança" };

export default async function Incidentes({ params }: PageProps<"/c/[cliente]/incidentes">) {
  const cliente = await carregarCliente(params);
  const incidentes = await listarIncidentes(cliente.id);

  return (
    <>
      <Cabecalho
        titulo="Incidentes de segurança"
        descricao="Incidentes que possam causar risco ou dano relevante aos titulares devem ser comunicados à ANPD e aos titulares em até 3 dias úteis do conhecimento (Res. CD/ANPD nº 15/2024)."
        acoes={
          <Link href={`/c/${cliente.id}/incidentes/novo`} className="botao">
            <Plus size={15} /> Registrar incidente
          </Link>
        }
      />

      {incidentes.length === 0 ? (
        <div className="painel"><Vazio>Nenhum incidente registrado.</Vazio></div>
      ) : (
        <div className="space-y-3">
          {incidentes.map((i) => {
            const limite = prazoAnpd(i.detectado_em);
            const encerrado = i.situacao === "encerrado";
            return (
              <article key={i.id} className="painel grid gap-4 p-4 lg:grid-cols-[1fr_300px]">
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <Etiqueta tom={tomRisco(i.gravidade)}>Gravidade {ROTULOS.gravidade[i.gravidade].toLowerCase()}</Etiqueta>
                    <span className="text-[12px] text-tinta-3">detectado em {formatarData(i.detectado_em)}</span>
                  </div>
                  <h2 className="text-[15px] font-semibold">{i.titulo}</h2>
                  {i.descricao && <p className="mt-1 text-[13.5px] text-tinta-2">{i.descricao}</p>}
                  <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-[13px]">
                    <div><dt className="rotulo">Titulares afetados</dt><dd>{i.titulares_afetados ?? "Não estimado"}</dd></div>
                    <div><dt className="rotulo">Dados afetados</dt><dd>{i.dados_afetados ?? "—"}</dd></div>
                    <div>
                      <dt className="rotulo">Prazo ANPD</dt>
                      <dd>
                        {formatarData(limite)} · <Prazo data={limite.toISOString()} encerrado={encerrado || i.comunicado_anpd} />
                      </dd>
                    </div>
                  </dl>
                </div>

                <form action={atualizarIncidente} className="space-y-2.5 border-t border-linha pt-3 text-[13.5px] lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                  <input type="hidden" name="id" value={i.id} />
                  <input type="hidden" name="cliente_id" value={cliente.id} />
                  <label className="block">
                    <span className="legenda">Situação</span>
                    <select name="situacao" defaultValue={i.situacao} className="campo">
                      {Object.entries(ROTULOS.situacaoIncidente).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
                    </select>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="comunicado_anpd" defaultChecked={i.comunicado_anpd} className="accent-marca" />
                    Comunicado à ANPD
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="comunicado_titulares" defaultChecked={i.comunicado_titulares} className="accent-marca" />
                    Comunicado aos titulares
                  </label>
                  <button className="botao-secundario">Atualizar</button>
                </form>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
