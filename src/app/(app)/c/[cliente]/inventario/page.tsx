import Link from "next/link";
import { Download, Plus } from "lucide-react";
import { Cabecalho, Etiqueta, Vazio, tomRisco } from "@/componentes/ui";
import { listarProcessos } from "@/lib/dados";
import { ROTULOS, artigoBaseLegal, formatarData, rotuloBaseLegal } from "@/lib/lgpd";
import type { Processo } from "@/lib/tipos";
import { carregarCliente } from "../carregar";

export const metadata = { title: "Inventário de dados" };

function Lista({ itens, max = 4 }: { itens: string[]; max?: number }) {
  if (itens.length === 0) return <span className="text-tinta-3">—</span>;
  const visiveis = itens.slice(0, max);
  return (
    <span className="text-tinta-2">
      {visiveis.join(", ")}
      {itens.length > max && <span className="text-tinta-3"> +{itens.length - max}</span>}
    </span>
  );
}

export default async function Inventario({ params }: PageProps<"/c/[cliente]/inventario">) {
  const cliente = await carregarCliente(params);
  const processos = await listarProcessos(cliente.id);

  const porArea = processos.reduce<Record<string, Processo[]>>((acc, p) => {
    (acc[p.area] ??= []).push(p);
    return acc;
  }, {});

  return (
    <>
      <Cabecalho
        titulo="Inventário de dados pessoais"
        descricao={`Registro das operações de tratamento de ${cliente.nome} (art. 37). ${processos.length} processos em ${Object.keys(porArea).length} áreas.`}
        acoes={
          <>
            <a href={`/c/${cliente.id}/inventario/csv`} className="botao-secundario">
              <Download size={14} /> Exportar CSV
            </a>
            <Link href={`/c/${cliente.id}/inventario/novo`} className="botao">
              <Plus size={15} /> Novo processo
            </Link>
          </>
        }
      />

      {processos.length === 0 ? (
        <div className="painel">
          <Vazio>
            Nenhum processo mapeado.{" "}
            <Link href={`/c/${cliente.id}/inventario/novo`} className="link">
              Cadastre o primeiro
            </Link>
            .
          </Vazio>
        </div>
      ) : (
        <div className="painel overflow-x-auto">
          <table className="tabela">
            <thead>
              <tr>
                <th>Processo</th>
                <th>Base legal</th>
                <th>Titulares</th>
                <th>Dados</th>
                <th>Risco</th>
                <th>Retenção</th>
                <th className="text-right">Atualizado</th>
              </tr>
            </thead>
            {Object.entries(porArea).map(([area, itens]) => (
              <tbody key={area}>
                <tr>
                  <td colSpan={7} className="!border-b-linha-forte bg-papel !py-1.5 text-[12px] font-medium text-tinta-2">
                    {area} <span className="font-normal text-tinta-3">· {itens.length}</span>
                  </td>
                </tr>
                {itens.map((p) => (
                  <tr key={p.id}>
                    <td className="max-w-[280px]">
                      <Link href={`/c/${cliente.id}/inventario/${p.id}`} className="font-medium hover:underline">
                        {p.nome}
                      </Link>
                      <div className="line-clamp-2 text-[12.5px] text-tinta-3">{p.finalidade}</div>
                      {(p.dados_sensiveis || p.transferencia_internacional) && (
                        <div className="mt-1 flex gap-1">
                          {p.dados_sensiveis && <Etiqueta tom="perigo">Sensível</Etiqueta>}
                          {p.transferencia_internacional && <Etiqueta tom="info">Internacional</Etiqueta>}
                        </div>
                      )}
                    </td>
                    <td className="max-w-[200px]">
                      {rotuloBaseLegal(p.base_legal)}
                      <div className="text-[12px] text-tinta-3">{artigoBaseLegal(p.base_legal)}</div>
                    </td>
                    <td><Lista itens={p.categorias_titulares} max={2} /></td>
                    <td className="max-w-[220px]"><Lista itens={p.dados_pessoais} /></td>
                    <td><Etiqueta tom={tomRisco(p.risco)}>{ROTULOS.risco[p.risco]}</Etiqueta></td>
                    <td className="max-w-[160px] text-tinta-2">
                      {p.retencao && !/não definido/i.test(p.retencao) ? p.retencao : <span className="text-alerta">Não definido</span>}
                    </td>
                    <td className="whitespace-nowrap text-right text-tinta-3">{formatarData(p.atualizado_em)}</td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      )}
    </>
  );
}
