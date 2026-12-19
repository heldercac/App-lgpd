import { notFound } from "next/navigation";
import { Cabecalho } from "@/componentes/ui";
import { BotaoExcluir } from "@/componentes/inventario";
import { obterProcesso } from "@/lib/dados";
import { fornecedores, sistemas } from "@/lib/dados/inventario";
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
  const [listaSistemas, listaFornecedores] = await Promise.all([sistemas.listar(cliente.id), fornecedores.listar(cliente.id)]);
  return (
    <>
      <Cabecalho
        titulo={processo.nome}
        descricao={`${processo.codigo ? processo.codigo + " · " : ""}${processo.area} · atualizado em ${formatarData(processo.atualizado_em)}`}
        acoes={<BotaoExcluir acao={excluirProcessoAcao} id={processo.id} clienteId={cliente.id} oque="esta operação" />}
        voltar={{ href: `/c/${cliente.id}/inventario`, rotulo: "Registro das operações" }}
      />
      <div className="max-w-3xl">
        <FormProcesso clienteId={cliente.id} processo={processo} sistemas={listaSistemas} fornecedores={listaFornecedores} />
      </div>
    </>
  );
}
