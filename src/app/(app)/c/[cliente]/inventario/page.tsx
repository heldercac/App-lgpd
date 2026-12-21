import Link from "next/link";
import { Download, Plus } from "lucide-react";
import { AbasInventario, Pontuacao } from "@/componentes/inventario";
import { Cabecalho, Etiqueta, Indicador, Vazio, tomRisco } from "@/componentes/ui";
import { ROTULOS, artigoBaseLegal, baseLegalDeSensivel, rotuloBaseLegal } from "@/lib/lgpd";
import { nivelDaOperacao } from "@/lib/indicadores";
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

type Filtros = {
  base?: string; natureza?: string; area?: string; titular?: string; risco?: string; volume?: string; conservacao?: string;
  tratamento?: string; frequencia?: string; meio?: string; papel?: string; sistema?: string;
};

const ou = (v: string | null | undefined, vazio: string) => v?.trim() || vazio;

const semConservacao = (p: Processo) => !p.retencao || /não definido/i.test(p.retencao);

/** Filtros que chegam do painel de indicadores. */
function aplicarFiltros(lista: Processo[], f: Filtros) {
  return lista.filter((p) => {
    if (f.base && (f.base === "nenhuma" ? !!p.base_legal : p.base_legal !== f.base)) return false;
    if (f.natureza && (f.natureza === "sensivel") !== p.dados_sensiveis) return false;
    if (f.area && (p.area?.trim() || "Sem área") !== f.area) return false;
    if (f.titular && !(p.categorias_titulares.length ? p.categorias_titulares : ["Não informada"]).includes(f.titular)) return false;
    if (f.risco && nivelDaOperacao(p) !== f.risco) return false;
    if (f.volume && (p.volume?.trim() || "Não informado") !== f.volume) return false;
    if (f.conservacao && (f.conservacao === "pendente") !== semConservacao(p)) return false;
    if (f.tratamento && !((p.tratamentos ?? []).length ? p.tratamentos! : ["Não informado"]).includes(f.tratamento)) return false;
    if (f.frequencia && ou(p.frequencia, "Não informada") !== f.frequencia) return false;
    if (f.meio && ou(p.meio, "Não informado") !== f.meio) return false;
    if (f.papel && ou(p.papel, "Não informado") !== f.papel) return false;
    if (f.sistema && (f.sistema === "nenhum" ? (p.sistema_ids ?? []).length > 0 : !(p.sistema_ids ?? []).includes(f.sistema))) return false;
    return true;
  });
}

function descreverFiltros(f: Filtros, nomeSistema: (id: string) => string | undefined) {
  const partes: string[] = [];
  if (f.base) partes.push(f.base === "nenhuma" ? "sem hipótese legal" : `hipótese legal: ${rotuloBaseLegal(f.base)}`);
  if (f.natureza) partes.push(f.natureza === "sensivel" ? "com dado sensível" : "somente dado pessoal");
  if (f.area) partes.push(`área: ${f.area}`);
  if (f.titular) partes.push(`titular: ${f.titular}`);
  if (f.risco) partes.push(`risco ${ROTULOS.risco[f.risco as Processo["risco"]] ?? f.risco}`);
  if (f.volume) partes.push(`volume: ${f.volume}`);
  if (f.conservacao) partes.push(f.conservacao === "pendente" ? "sem prazo de conservação" : "com prazo de conservação");
  if (f.tratamento) partes.push(`tratamento: ${f.tratamento}`);
  if (f.frequencia) partes.push(`frequência: ${f.frequencia}`);
  if (f.meio) partes.push(`meio: ${f.meio}`);
  if (f.papel) partes.push(`papel do cliente: ${f.papel}`);
  if (f.sistema) partes.push(f.sistema === "nenhum" ? "sem sistema vinculado" : `sistema: ${nomeSistema(f.sistema) ?? "não encontrado"}`);
  return partes.join(" · ");
}

export default async function Inventario({ params, searchParams }: PageProps<"/c/[cliente]/inventario">) {
  const cliente = await carregarCliente(params);
  const filtros = (await searchParams) as Filtros;
  const inv = await carregarInventario(cliente.id);
  const todas = inv.processos;
  const filtro = descreverFiltros(filtros, (id) => inv.sistemas.find((s) => s.id === id)?.nome);
  const processos = filtro ? aplicarFiltros(todas, filtros) : todas;
  const conta = (f: (p: Processo) => boolean) => processos.filter(f).length;
  const nomeSistema = (id: string) => inv.sistemas.find((s) => s.id === id)?.nome;
  const semRetencao = conta(semConservacao);
  const sensivelArt7 = conta((p) => p.dados_sensiveis && !baseLegalDeSensivel(p.base_legal));
  const semAvaliacao = conta((p) => !p.impacto || !p.probabilidade);

  const porArea = processos.reduce<Record<string, Processo[]>>((acc, p) => {
    (acc[p.area] ??= []).push(p);
    return acc;
  }, {});

  return (
    <>
      <Cabecalho
        titulo="Registro das operações de tratamento"
        descricao={`Operações de tratamento de dados pessoais de ${cliente.nome} (art. 37). ${todas.length} operações em ${new Set(todas.map((p) => p.area)).size} áreas.`}
        acoes={
          <>
            <a href={`/c/${cliente.id}/inventario/csv`} className="botao-secundario">
              <Download size={14} /> Exportar CSV
            </a>
            <Link href={`/c/${cliente.id}/inventario/novo`} className="botao">
              <Plus size={15} /> Nova operação
            </Link>
          </>
        }
      />

      <AbasInventario clienteId={cliente.id} contagens={inv.contagens} />

      {filtro && (
        <p className="mb-4 flex flex-wrap items-center gap-x-3 rounded-campo border border-linha bg-marca-clara px-3 py-2 text-[13px]">
          <span>
            Mostrando {processos.length} de {todas.length} operações · {filtro}
          </span>
          <Link href={`/c/${cliente.id}/inventario`} className="underline">
            Limpar filtro
          </Link>
          <Link href={`/c/${cliente.id}/indicadores`} className="ml-auto text-tinta-2 underline">
            Voltar aos indicadores
          </Link>
        </p>
      )}

      {processos.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-y-4">
          <Indicador valor={conta((p) => p.risco === "alto")} rotulo="Risco alto" tom={conta((p) => p.risco === "alto") ? "perigo" : undefined} />
          <Indicador valor={conta((p) => p.risco === "medio")} rotulo="Risco médio" />
          <Indicador valor={conta((p) => p.dados_sensiveis)} rotulo="Com dado sensível" />
          <Indicador valor={sensivelArt7} rotulo="Sensível com base do art. 7º" tom={sensivelArt7 ? "alerta" : undefined} />
          <Indicador valor={semRetencao} rotulo="Sem prazo de conservação" tom={semRetencao ? "alerta" : undefined} />
          <Indicador valor={semAvaliacao} rotulo="Sem análise 5 × 5" />
        </div>
      )}

      {processos.length === 0 && filtro ? (
        <div className="painel">
          <Vazio>Nenhuma operação com esse filtro.</Vazio>
        </div>
      ) : processos.length === 0 ? (
        <div className="painel">
          <Vazio>
            Nenhuma operação registrada.{" "}
            <Link href={`/c/${cliente.id}/inventario/novo`} className="link">
              Cadastre o primeiro
            </Link>{" "}
            ou{" "}
            <Link href={`/c/${cliente.id}/inventario/importar`} className="link">
              importe a planilha de inventário
            </Link>
            .
          </Vazio>
        </div>
      ) : (
        <div className="painel overflow-x-auto">
          <table className="tabela">
            <thead>
              <tr>
                <th>Operação</th>
                <th>Base legal</th>
                <th>Titulares</th>
                <th>Dados</th>
                <th>Sistemas</th>
                <th>Conservação</th>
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
