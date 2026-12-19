import Link from "next/link";
import { Plus } from "lucide-react";
import { AbasInventario, Pontuacao } from "@/componentes/inventario";
import { Cabecalho, Etiqueta, Vazio } from "@/componentes/ui";
import { carregarCliente } from "../../carregar";
import { carregarInventario } from "../dados";

export const metadata = { title: "Compartilhamentos" };

const INSEGUROS = /sem seguran|e-mail comum|whatsapp|telegram|mensageiro/i;

export default async function Compartilhamentos({ params }: PageProps<"/c/[cliente]/inventario/compartilhamentos">) {
  const cliente = await carregarCliente(params);
  const inv = await carregarInventario(cliente.id);
  const base = `/c/${cliente.id}/inventario/compartilhamentos`;
  const processo = (id: string | null) => inv.processos.find((p) => p.id === id);

  return (
    <>
      <Cabecalho
        titulo="Inventário de dados pessoais"
        descricao="Para quem os dados saem, por qual meio e com que frequência (transferências externas)."
        acoes={
          <Link href={`${base}/novo`} className="botao">
            <Plus size={15} /> Novo compartilhamento
          </Link>
        }
      />
      <AbasInventario clienteId={cliente.id} contagens={inv.contagens} />
      <div className="painel overflow-x-auto">
        {inv.compartilhamentos.length === 0 ? (
          <Vazio>Nenhum compartilhamento registrado.</Vazio>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th>Quem recebe</th>
                <th>Processo</th>
                <th>Dados</th>
                <th>Método</th>
                <th>Frequência</th>
                <th>Risco</th>
              </tr>
            </thead>
            <tbody>
              {inv.compartilhamentos.map((c) => {
                const p = processo(c.processo_id);
                return (
                  <tr key={c.id}>
                    <td className="max-w-[220px]">
                      <Link href={`${base}/${c.id}`} className="font-medium hover:underline">
                        {c.destino}
                      </Link>
                      {(c.dados_sensiveis || c.internacional) && (
                        <div className="mt-1 flex gap-1">
                          {c.dados_sensiveis && <Etiqueta tom="perigo">Sensível</Etiqueta>}
                          {c.internacional && <Etiqueta tom="info">Internacional</Etiqueta>}
                        </div>
                      )}
                    </td>
                    <td className="max-w-[200px]">
                      {p ? (
                        <>
                          <Link href={`/c/${cliente.id}/inventario/${p.id}`} className="hover:underline">{p.nome}</Link>
                          <div className="text-[12px] text-tinta-3">{p.area}</div>
                        </>
                      ) : (
                        <span className="text-alerta">Sem processo</span>
                      )}
                    </td>
                    <td className="max-w-[240px] text-tinta-2"><span className="line-clamp-2">{c.dados ?? "—"}</span></td>
                    <td className={`max-w-[200px] ${c.metodo && INSEGUROS.test(c.metodo) ? "text-alerta" : "text-tinta-2"}`}>{c.metodo ?? "—"}</td>
                    <td className="text-tinta-2">{c.frequencia ?? "—"}</td>
                    <td><Pontuacao impacto={c.impacto} probabilidade={c.probabilidade} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
