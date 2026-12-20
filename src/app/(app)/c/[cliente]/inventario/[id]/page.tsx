import { notFound } from "next/navigation";
import Link from "next/link";
import { Cabecalho, Etiqueta } from "@/componentes/ui";
import { INDICACOES, SITUACOES_IMPACTO, triar } from "@/lib/impacto";
import { BotaoExcluir } from "@/componentes/inventario";
import { obterProcesso } from "@/lib/dados";
import { avaliacoesLegitimo, fornecedores, relatoriosImpacto, sistemas, transferencias } from "@/lib/dados/inventario";
import { SITUACOES_TRANSFERENCIA, situacaoTransferencia } from "@/lib/transferencia";
import { CONCLUSOES } from "@/lib/legitimo-interesse";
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
  const [listaSistemas, listaFornecedores, impactos, legitimos, transfs] = await Promise.all([
    sistemas.listar(cliente.id),
    fornecedores.listar(cliente.id),
    relatoriosImpacto.listar(cliente.id),
    avaliacoesLegitimo.listar(cliente.id),
    transferencias.listar(cliente.id),
  ]);
  const transfDaOperacao = transfs.filter((t) => t.processo_ids.includes(processo.id));
  const legitimo = legitimos.find((a) => a.processo_id === processo.id);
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
      {(legitimo || processo.base_legal === "legitimo_interesse") && (
        <div className="painel mb-6 flex max-w-3xl flex-wrap items-center gap-3 px-4 py-3 text-[13.5px]">
          <span className="font-medium">Legítimo interesse</span>
          {legitimo ? (
            <>
              {legitimo.versao > 0 && legitimo.conclusao ? (
                <Etiqueta tom={CONCLUSOES[legitimo.conclusao].tom}>{CONCLUSOES[legitimo.conclusao].rotulo}</Etiqueta>
              ) : (
                <Etiqueta tom="neutro">Rascunho</Etiqueta>
              )}
              <Link href={`/c/${cliente.id}/legitimo-interesse/${legitimo.id}`} className="link">
                Abrir avaliação
              </Link>
            </>
          ) : (
            <>
              <Etiqueta tom="alerta">Sem avaliação</Etiqueta>
              <Link href={`/c/${cliente.id}/legitimo-interesse/novo?processo=${processo.id}`} className="link">
                Avaliar
              </Link>
            </>
          )}
        </div>
      )}
      {(transfDaOperacao.length > 0 || processo.transferencia_internacional) && (
        <div className="painel mb-6 flex max-w-3xl flex-wrap items-center gap-3 px-4 py-3 text-[13.5px]">
          <span className="font-medium">Transferência internacional</span>
          {transfDaOperacao.length ? (
            transfDaOperacao.map((t) => (
              <span key={t.id} className="inline-flex items-center gap-2">
                <Etiqueta tom={SITUACOES_TRANSFERENCIA[situacaoTransferencia(t)].tom}>{SITUACOES_TRANSFERENCIA[situacaoTransferencia(t)].rotulo}</Etiqueta>
                <Link href={`/c/${cliente.id}/transferencias/${t.id}`} className="link">
                  {t.destinatario}
                </Link>
              </span>
            ))
          ) : (
            <>
              <Etiqueta tom="alerta">Sem mecanismo cadastrado</Etiqueta>
              <Link href={`/c/${cliente.id}/transferencias`} className="link">
                Cadastrar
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
