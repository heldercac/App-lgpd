import { notFound } from "next/navigation";
import { BotaoExcluir } from "@/componentes/inventario";
import { Cabecalho } from "@/componentes/ui";
import { fornecedores } from "@/lib/dados/inventario";
import { excluirFornecedor } from "@/app/(app)/acoes-inventario";
import { carregarCliente } from "../../../../carregar";
import { FormFornecedor } from "../../../formularios";

export const metadata = { title: "Editar operador" };

export default async function EditarOperador({ params }: PageProps<"/c/[cliente]/inventario/fornecedores/[id]/editar">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const f = await fornecedores.obter(id);
  if (!f || f.cliente_id !== cliente.id) notFound();
  return (
    <>
      <Cabecalho
        titulo={f.nome}
        descricao="Cadastro do operador"
        voltar={{ href: `/c/${cliente.id}/inventario/fornecedores/${f.id}`, rotulo: f.nome }}
        acoes={<BotaoExcluir acao={excluirFornecedor} id={f.id} clienteId={cliente.id} oque="este operador" />}
      />
      <div className="max-w-3xl">
        <FormFornecedor clienteId={cliente.id} fornecedor={f} />
      </div>
    </>
  );
}
