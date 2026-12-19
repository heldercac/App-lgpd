import { notFound } from "next/navigation";
import { BotaoExcluir } from "@/componentes/inventario";
import { Cabecalho } from "@/componentes/ui";
import { fornecedores } from "@/lib/dados/inventario";
import { excluirFornecedor } from "@/app/(app)/acoes-inventario";
import { carregarCliente } from "../../../carregar";
import { FormFornecedor } from "../../formularios";

export const metadata = { title: "Fornecedor" };

export default async function Fornecedor({ params }: PageProps<"/c/[cliente]/inventario/fornecedores/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const f = id === "novo" ? undefined : await fornecedores.obter(id);
  if (id !== "novo" && (!f || f.cliente_id !== cliente.id)) notFound();
  return (
    <>
      <Cabecalho
        titulo={f?.nome ?? "Novo fornecedor"}
        descricao={cliente.nome}
        voltar={{ href: `/c/${cliente.id}/inventario/fornecedores`, rotulo: "Fornecedores" }}
        acoes={f && <BotaoExcluir acao={excluirFornecedor} id={f.id} clienteId={cliente.id} oque="este fornecedor" />}
      />
      <div className="max-w-3xl">
        <FormFornecedor clienteId={cliente.id} fornecedor={f ?? undefined} />
      </div>
    </>
  );
}
