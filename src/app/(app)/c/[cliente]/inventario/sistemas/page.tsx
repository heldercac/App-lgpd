import Link from "next/link";
import { ListChecks, Plus } from "lucide-react";
import { AbasInventario, Pontuacao } from "@/componentes/inventario";
import { Cabecalho, Etiqueta, Vazio } from "@/componentes/ui";
import { resumirControles } from "@/lib/controles";
import { carregarCliente } from "../../carregar";
import { carregarInventario } from "../dados";

export const metadata = { title: "Sistemas" };

export default async function Sistemas({ params }: PageProps<"/c/[cliente]/inventario/sistemas">) {
  const cliente = await carregarCliente(params);
  const inv = await carregarInventario(cliente.id);
  const base = `/c/${cliente.id}/inventario/sistemas`;
  const usoPor = (id: string) => inv.processos.filter((p) => p.sistema_ids?.includes(id)).length;

  return (
    <>
      <Cabecalho
        titulo="Registro das operações de tratamento"
        descricao="Sistemas, bancos de dados e arquivos onde os dados pessoais são armazenados (art. 46)."
        acoes={
          <>
            <Link href={`${base}/classificacao`} className="botao-secundario">
              <ListChecks size={15} /> Classificar por planilha
            </Link>
            <Link href={`${base}/novo`} className="botao">
              <Plus size={15} /> Novo sistema
            </Link>
          </>
        }
      />
      <AbasInventario clienteId={cliente.id} contagens={inv.contagens} />
      <div className="painel overflow-x-auto">
        {inv.sistemas.length === 0 ? (
          <Vazio>Nenhum sistema cadastrado.</Vazio>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th>Sistema</th>
                <th>Hospedagem</th>
                <th>Localização</th>
                <th>Responsáveis</th>
                <th className="text-right">Operações</th>
                <th>Medidas de segurança</th>
                <th>Risco</th>
              </tr>
            </thead>
            <tbody>
              {inv.sistemas.map((s) => (
                <tr key={s.id}>
                  <td className="max-w-[260px]">
                    <Link href={`${base}/${s.id}`} className="font-medium hover:underline">
                      {s.nome}
                    </Link>
                    {s.certificacoes && <div className="text-[12px] text-tinta-3">{s.certificacoes}</div>}
                  </td>
                  <td className="text-tinta-2">{s.hospedagem ?? "—"}</td>
                  <td>
                    {s.localizacao && !/brasil/i.test(s.localizacao) ? <Etiqueta tom="info">{s.localizacao}</Etiqueta> : <span className="text-tinta-2">{s.localizacao ?? "—"}</span>}
                  </td>
                  <td className="max-w-[220px] text-tinta-2">
                    {[s.responsavel_ambiente, s.responsavel_operacao].filter(Boolean).join(" · ") || "—"}
                  </td>
                  <td className="text-right font-mono text-tinta-2">{usoPor(s.id)}</td>
                  <td className="whitespace-nowrap">
                    {(() => {
                      const r = resumirControles(s.controles);
                      return (
                        <Link href={`${base}/${s.id}/controles`} className="hover:underline">
                          {r.indice === null ? <span className="text-tinta-3">Não avaliado</span> : <span className="font-medium">{r.indice}%</span>}
                          {r.nao > 0 && <span className="ml-2 text-[12px] text-perigo">{r.nao} não atende</span>}
                          {r.aClassificar > 0 && <span className="ml-2 text-[12px] text-alerta">{r.aClassificar} a classificar</span>}
                        </Link>
                      );
                    })()}
                  </td>
                  <td><Pontuacao impacto={s.impacto} probabilidade={s.probabilidade} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
