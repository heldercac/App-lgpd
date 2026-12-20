import { notFound } from "next/navigation";
import Link from "next/link";
import { Cabecalho, Etiqueta } from "@/componentes/ui";
import { INDICACOES, SITUACOES_IMPACTO, triar } from "@/lib/impacto";
import { BotaoExcluir } from "@/componentes/inventario";
import { obterProcesso } from "@/lib/dados";
import { fornecedores, relatoriosImpacto, sistemas } from "@/lib/dados/inventario";
import { excluirProcessoAcao } from "@/app/(app)/acoes-inventario";
import { formatarData } from "@/lib/lgpd";
import { carregarCliente } from "../../carregar";
import { FormProcesso } from "../form-processo";

export const metadata = { title: "Operação de tratamento" };

export default async function EditarProcesso({ params }: PageProps<"/c/[cliente]/inventario/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const processo = await obterProcesso(id);
  if (!processo || processo.cliente_id !== cliente.id) notFound();
  const [listaSistemas, listaFornecedores, impactos] = await Promise.all([sistemas.listar(cliente.id), fornecedores.listar(cliente.id), relatoriosImpacto.listar(cliente.id)]);
  const triagem = triar(processo);
  const impacto = impactos.find((r) => r.processo_ids.includes(processo.id));
  return (
    <>
      <Cabecalho
        titulo={processo.nome}
        descricao={`${processo.codigo ? processo.codigo + " · " : ""}${processo.area} · atualizado em ${formatarData(processo.atualizado_em)}`}
        acoes={<BotaoExcluir acao={excluirProcessoAcao} id={processo.id} clienteId={cliente.id} oque="esta operação" />}
        voltar={{ href: `/c/${cliente.id}/inventario`, rotulo: "Registro das operações" }}
      />
      {(impacto || triagem.indicacao !== "nao_indicado") && (
        <div className="painel mb-6 flex max-w-3xl flex-wrap items-center gap-3 px-4 py-3 text-[13.5px]">
          <span className="font-medium">Relatório de impacto</span>
          {impacto ? (
            <>
              <Etiqueta tom={SITUACOES_IMPACTO[impacto.situacao].tom}>{SITUACOES_IMPACTO[impacto.situacao].rotulo}</Etiqueta>
              <Link href={`/c/${cliente.id}/impacto/${impacto.id}`} className="link">
                {impacto.codigo ?? impacto.titulo}
              </Link>
            </>
          ) : (
            <>
              <Etiqueta tom={INDICACOES[triagem.indicacao].tom}>{INDICACOES[triagem.indicacao].rotulo}</Etiqueta>
              <span className="text-tinta-2">Ainda não elaborado.</span>
              <Link href={`/c/${cliente.id}/impacto/novo?processo=${processo.id}`} className="link">
                Elaborar
              </Link>
            </>
          )}
        </div>
      )}
      <div className="max-w-3xl">
        <FormProcesso clienteId={cliente.id} processo={processo} sistemas={listaSistemas} fornecedores={listaFornecedores} />
      </div>
    </>
  );
}
