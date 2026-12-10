import { Cabecalho } from "@/componentes/ui";
import { carregarCliente } from "../../carregar";
import { FormProcesso } from "../form-processo";

export const metadata = { title: "Novo processo" };

export default async function NovoProcesso({ params }: PageProps<"/c/[cliente]/inventario/novo">) {
  const cliente = await carregarCliente(params);
  return (
    <>
      <Cabecalho titulo="Novo processo" descricao={cliente.nome} voltar={{ href: `/c/${cliente.id}/inventario`, rotulo: "Inventário" }} />
      <div className="max-w-3xl">
        <FormProcesso clienteId={cliente.id} />
      </div>
    </>
  );
}
