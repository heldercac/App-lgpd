import Link from "next/link";
import { Plus } from "lucide-react";
import { AbasInventario, Pontuacao } from "@/componentes/inventario";
import { Cabecalho, Etiqueta, Vazio, tomRisco } from "@/componentes/ui";
import { formatarData } from "@/lib/lgpd";
import { carregarCliente } from "../../carregar";
import { carregarInventario } from "../dados";

export const metadata = { title: "Fornecedores" };

const tomCriticidade = (c: string | null) => tomRisco((c ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase());

export default async function Fornecedores({ params }: PageProps<"/c/[cliente]/inventario/fornecedores">) {
  const cliente = await carregarCliente(params);
  const inv = await carregarInventario(cliente.id);
  const base = `/c/${cliente.id}/inventario/fornecedores`;
  const usoPor = (id: string) => inv.processos.filter((p) => p.fornecedor_ids?.includes(id)).length;
  const semQualificacao = inv.fornecedores.filter((f) => !f.qualificacao_data).length;

  return (
    <>
      <Cabecalho
        titulo="Inventário de dados pessoais"
        descricao={`Operadores e terceiros que tratam dados pessoais em nome de ${cliente.nome}.${semQualificacao ? ` ${semQualificacao} ainda sem qualificação registrada.` : ""}`}
        acoes={
          <Link href={`${base}/novo`} className="botao">
            <Plus size={15} /> Novo fornecedor
          </Link>
        }
      />
      <AbasInventario clienteId={cliente.id} contagens={inv.contagens} />
      <div className="painel overflow-x-auto">
        {inv.fornecedores.length === 0 ? (
          <Vazio>Nenhum fornecedor cadastrado.</Vazio>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th>Fornecedor</th>
                <th>Objeto</th>
                <th>Criticidade</th>
                <th>DPO</th>
                <th>Qualificação</th>
                <th className="text-right">Processos</th>
                <th>Risco</th>
              </tr>
            </thead>
            <tbody>
              {inv.fornecedores.map((f) => (
                <tr key={f.id}>
                  <td className="max-w-[240px]">
                    <Link href={`${base}/${f.id}`} className="font-medium hover:underline">
                      {f.nome}
                    </Link>
                    <div className="text-[12px] text-tinta-3">{[f.area, f.cnpj].filter(Boolean).join(" · ")}</div>
                  </td>
                  <td className="max-w-[240px] text-tinta-2"><span className="line-clamp-2">{f.objeto ?? "—"}</span></td>
                  <td>{f.criticidade ? <Etiqueta tom={tomCriticidade(f.criticidade)}>{f.criticidade}</Etiqueta> : <span className="text-tinta-3">—</span>}</td>
                  <td className="text-tinta-2">{f.dpo_email ?? f.dpo_nome ?? <span className="text-tinta-3">—</span>}</td>
                  <td className="whitespace-nowrap">
                    {f.qualificacao_data ? (
                      <span className="text-tinta-2">{f.qualificacao_resultado ?? "Feita"} · {formatarData(f.qualificacao_data)}</span>
                    ) : (
                      <span className="text-alerta">Pendente</span>
                    )}
                  </td>
                  <td className="text-right font-mono text-tinta-2">{usoPor(f.id)}</td>
                  <td><Pontuacao impacto={f.impacto} probabilidade={f.probabilidade} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
