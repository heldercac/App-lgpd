import { exigirEquipe } from "@/app/(app)/acesso";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Cabecalho, Etiqueta, Vazio } from "@/componentes/ui";
import { listarClientes } from "@/lib/dados";
import { ROTULOS, formatarData } from "@/lib/lgpd";

export const metadata = { title: "Clientes" };

const TOM = { implantacao: "info", manutencao: "ok", pausado: "neutro" } as const;

export default async function Clientes() {
  await exigirEquipe();
  const clientes = await listarClientes();
  return (
    <>
      <Cabecalho
        titulo="Clientes"
        descricao="Empresas atendidas pela consultoria. Cada uma tem registro das operações, requerimentos de titulares, incidentes e plano de ação próprios."
        acoes={
          <Link href="/clientes/novo" className="botao">
            <Plus size={15} /> Novo cliente
          </Link>
        }
      />
      <div className="painel overflow-hidden">
        {clientes.length === 0 ? (
          <Vazio>Nenhum cliente cadastrado ainda.</Vazio>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th>Empresa</th>
                <th>CNPJ</th>
                <th>Setor</th>
                <th>Encarregado</th>
                <th>Situação</th>
                <th>Desde</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link href={`/c/${c.id}`} className="font-medium hover:underline">
                      {c.nome_fantasia ?? c.razao_social}
                    </Link>
                    {c.nome_fantasia && <div className="text-[12px] text-tinta-3">{c.razao_social}</div>}
                  </td>
                  <td className="font-mono text-[12.5px] text-tinta-2">{c.cnpj ?? "—"}</td>
                  <td className="text-tinta-2">{c.setor ?? "—"}</td>
                  <td>
                    {c.encarregado_nome ?? <span className="text-alerta">Não nomeado</span>}
                    {c.encarregado_email && <div className="text-[12px] text-tinta-3">{c.encarregado_email}</div>}
                  </td>
                  <td>
                    <Etiqueta tom={TOM[c.situacao]}>{ROTULOS.situacaoCliente[c.situacao]}</Etiqueta>
                  </td>
                  <td className="text-tinta-2">{formatarData(c.criado_em)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
