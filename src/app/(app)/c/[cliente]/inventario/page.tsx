import Link from "next/link";
import { Download, Plus } from "lucide-react";
import { AbasInventario, Pontuacao } from "@/componentes/inventario";
import { Cabecalho, Etiqueta, Indicador, Vazio, tomRisco } from "@/componentes/ui";
import { ROTULOS, artigoBaseLegal, baseLegalDeSensivel, rotuloBaseLegal } from "@/lib/lgpd";
import type { Processo } from "@/lib/tipos";
import { carregarCliente } from "../carregar";
import { carregarInventario } from "./dados";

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
  const inv = await carregarInventario(cliente.id);
  const { processos } = inv;
  const conta = (f: (p: Processo) => boolean) => processos.filter(f).length;
  const nomeSistema = (id: string) => inv.sistemas.find((s) => s.id === id)?.nome;
  const semRetencao = conta((p) => !p.retencao || /não definido/i.test(p.retencao));
  const sensivelArt7 = conta((p) => p.dados_sensiveis && !baseLegalDeSensivel(p.base_legal));
  const semAvaliacao = conta((p) => !p.impacto || !p.probabilidade);

  const porArea = processos.reduce<Record<string, Processo[]>>((acc, p) => {
    (acc[p.area] ??= []).push(p);
    return acc;
  }, {});

  return (
    <>
      <Cabecalho
        titulo="Inventário de dados pessoais"
        descricao={`Registro das operações de tratamento de ${cliente.nome} (art. 37), no modelo do Mapa de Dados Pessoais. ${processos.length} processos em ${Object.keys(porArea).length} áreas.`}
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

      <AbasInventario clienteId={cliente.id} contagens={inv.contagens} />

      {processos.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-y-4">
          <Indicador valor={conta((p) => p.risco === "alto")} rotulo="Risco alto" tom={conta((p) => p.risco === "alto") ? "perigo" : undefined} />
          <Indicador valor={conta((p) => p.risco === "medio")} rotulo="Risco médio" />
          <Indicador valor={conta((p) => p.dados_sensiveis)} rotulo="Com dados sensíveis" />
          <Indicador valor={sensivelArt7} rotulo="Sensível com base do art. 7º" tom={sensivelArt7 ? "alerta" : undefined} />
          <Indicador valor={semRetencao} rotulo="Sem prazo de retenção" tom={semRetencao ? "alerta" : undefined} />
          <Indicador valor={semAvaliacao} rotulo="Sem análise 5 × 5" />
        </div>
      )}

      {processos.length === 0 ? (
        <div className="painel">
          <Vazio>
            Nenhum processo mapeado.{" "}
            <Link href={`/c/${cliente.id}/inventario/novo`} className="link">
              Cadastre o primeiro
            </Link>{" "}
            ou{" "}
            <Link href={`/c/${cliente.id}/inventario/importar`} className="link">
              importe a planilha do mapa de dados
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
                <th>Sistemas</th>
                <th>Retenção</th>
                <th>Risco</th>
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
                      {p.codigo && <span className="mr-1.5 font-mono text-[11.5px] text-tinta-3">{p.codigo}</span>}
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
                      {p.base_legal ? rotuloBaseLegal(p.base_legal) : <span className="text-perigo">Não definida</span>}
                      <div className="text-[12px] text-tinta-3">{artigoBaseLegal(p.base_legal)}</div>
                    </td>
                    <td><Lista itens={p.categorias_titulares} max={2} /></td>
                    <td className="max-w-[220px]"><Lista itens={p.dados_pessoais} max={3} /></td>
                    <td className="max-w-[160px]"><Lista itens={(p.sistema_ids ?? []).map(nomeSistema).filter((n): n is string => !!n)} max={2} /></td>
                    <td className="max-w-[160px] text-tinta-2">
                      {p.retencao && !/não definido/i.test(p.retencao) ? <span className="line-clamp-2">{p.retencao}</span> : <span className="text-alerta">Não definido</span>}
                    </td>
                    <td>
                      {p.impacto && p.probabilidade ? (
                        <Pontuacao impacto={p.impacto} probabilidade={p.probabilidade} />
                      ) : (
                        <Etiqueta tom={tomRisco(p.risco)}>{ROTULOS.risco[p.risco]}</Etiqueta>
                      )}
                    </td>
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
