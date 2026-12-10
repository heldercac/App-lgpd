import { notFound } from "next/navigation";
import { Cabecalho } from "@/componentes/ui";
import { obterProcesso } from "@/lib/dados";
import { formatarData } from "@/lib/lgpd";
import { carregarCliente } from "../../carregar";
import { FormProcesso } from "../form-processo";

export const metadata = { title: "Processo" };

export default async function EditarProcesso({ params }: PageProps<"/c/[cliente]/inventario/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const processo = await obterProcesso(id);
  if (!processo || processo.cliente_id !== cliente.id) notFound();
  return (
    <>
      <Cabecalho
        titulo={processo.nome}
        descricao={`${processo.area} · atualizado em ${formatarData(processo.atualizado_em)}`}
        voltar={{ href: `/c/${cliente.id}/inventario`, rotulo: "Inventário" }}
      />
      <div className="max-w-3xl">
        <FormProcesso clienteId={cliente.id} processo={processo} />
      </div>
    </>
  );
}
