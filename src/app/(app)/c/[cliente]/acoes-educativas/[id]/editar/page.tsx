import { notFound } from "next/navigation";
import { Cabecalho } from "@/componentes/ui";
import { listarProcessos } from "@/lib/dados";
import { acoesEducativas } from "@/lib/dados/inventario";
import { carregarCliente } from "../../../carregar";
import { EditorAcaoEducativa } from "../../editor";

export const metadata = { title: "Editar ação educativa" };

export default async function EditarAcaoEducativa({ params }: PageProps<"/c/[cliente]/acoes-educativas/[id]/editar">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const a = await acoesEducativas.obter(id);
  if (!a || a.cliente_id !== cliente.id) notFound();
  const processos = await listarProcessos(cliente.id);
  const areas = [...new Set([...processos.map((p) => p.area), ...a.areas].filter(Boolean))].sort((x, y) => x.localeCompare(y));
  const voltar = `/c/${cliente.id}/acoes-educativas/${a.id}`;
  return (
    <>
      <Cabecalho titulo={a.titulo} descricao="Ação educativa (arts. 41, § 2º, III, e 50)." voltar={{ href: voltar, rotulo: "Ação educativa" }} />
      <div className="max-w-4xl">
        <EditorAcaoEducativa clienteId={cliente.id} acao={a} areasDoRegistro={areas} cancelar={voltar} />
      </div>
    </>
  );
}
