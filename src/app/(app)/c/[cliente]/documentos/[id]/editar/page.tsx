import { notFound } from "next/navigation";
import { regerarDocumento } from "@/app/(app)/acoes-documentos";
import { Formulario } from "@/componentes/formulario";
import { Cabecalho } from "@/componentes/ui";
import { documentos } from "@/lib/dados/inventario";
import { modeloDocumento } from "@/lib/documentos/modelos";
import { carregarCliente } from "../../../carregar";
import { CamposParametros } from "../../parametros";
import { EditorDocumento } from "./editor";

export const metadata = { title: "Editar documento" };

export default async function EditarDocumento({ params }: PageProps<"/c/[cliente]/documentos/[id]/editar">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const doc = await documentos.obter(id);
  if (!doc || doc.cliente_id !== cliente.id) notFound();
  const modelo = modeloDocumento(doc.modelo);
  const voltar = `/c/${cliente.id}/documentos/${doc.id}`;

  return (
    <>
      <Cabecalho titulo={`Editar: ${doc.titulo}`} voltar={{ href: voltar, rotulo: doc.titulo }} />
      <EditorDocumento doc={doc} voltar={voltar} />

      {modelo && (
        <details className="painel mt-8 max-w-2xl p-5">
          <summary className="cursor-pointer text-[14px] font-medium">Gerar o texto de novo a partir do modelo</summary>
          <p className="mb-4 mt-2 text-[13px] text-tinta-2">
            {modelo.usaRegistro
              ? "Use quando o registro das operações mudar. O texto é montado de novo com os dados atuais e "
              : "O texto é montado de novo com os campos abaixo e "}
            <span className="text-alerta">substitui o que está em edição</span> (as versões aprovadas continuam no histórico).
          </p>
          <Formulario acao={regerarDocumento} rotulo="Gerar de novo">
            <input type="hidden" name="cliente_id" value={cliente.id} />
            <input type="hidden" name="id" value={doc.id} />
            <CamposParametros parametros={modelo.parametros} valores={doc.parametros} />
          </Formulario>
        </details>
      )}
    </>
  );
}
