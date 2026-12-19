import { Cabecalho } from "@/componentes/ui";
import { fornecedores, sistemas } from "@/lib/dados/inventario";
import { carregarCliente } from "../../carregar";
import { FormProcesso } from "../form-processo";

export const metadata = { title: "Novo processo" };

export default async function NovoProcesso({ params }: PageProps<"/c/[cliente]/inventario/novo">) {
  const cliente = await carregarCliente(params);
  const [listaSistemas, listaFornecedores] = await Promise.all([sistemas.listar(cliente.id), fornecedores.listar(cliente.id)]);
  return (
    <>
      <Cabecalho titulo="Novo processo" descricao={cliente.nome} voltar={{ href: `/c/${cliente.id}/inventario`, rotulo: "Inventário" }} />
      <div className="max-w-3xl">
        <FormProcesso clienteId={cliente.id} sistemas={listaSistemas} fornecedores={listaFornecedores} />
      </div>
    </>
  );
}
