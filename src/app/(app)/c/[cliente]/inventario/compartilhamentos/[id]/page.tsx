import { notFound } from "next/navigation";
import { BotaoExcluir } from "@/componentes/inventario";
import { Cabecalho } from "@/componentes/ui";
import { listarProcessos } from "@/lib/dados";
import { compartilhamentos } from "@/lib/dados/inventario";
import { excluirCompartilhamento } from "@/app/(app)/acoes-inventario";
import { carregarCliente } from "../../../carregar";
import { FormCompartilhamento } from "../../formularios";

export const metadata = { title: "Uso compartilhado" };

export default async function Compartilhamento({ params }: PageProps<"/c/[cliente]/inventario/compartilhamentos/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const c = id === "novo" ? undefined : await compartilhamentos.obter(id);
  if (id !== "novo" && (!c || c.cliente_id !== cliente.id)) notFound();
  const processos = await listarProcessos(cliente.id);
  return (
    <>
      <Cabecalho
        titulo={c ? `Uso compartilhado com ${c.destino}` : "Novo uso compartilhado"}
        descricao={cliente.nome}
        voltar={{ href: `/c/${cliente.id}/inventario/compartilhamentos`, rotulo: "Uso compartilhado" }}
        acoes={c && <BotaoExcluir acao={excluirCompartilhamento} id={c.id} clienteId={cliente.id} oque="este uso compartilhado" />}
      />
      <div className="max-w-3xl">
        <FormCompartilhamento clienteId={cliente.id} compartilhamento={c ?? undefined} processos={processos} />
      </div>
    </>
  );
}
