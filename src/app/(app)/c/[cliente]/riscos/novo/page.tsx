import { criarRiscoAvulso } from "@/app/(app)/acoes-riscos";
import { Formulario } from "@/componentes/formulario";
import { CampoRisco } from "@/componentes/inventario";
import { Cabecalho, Campo } from "@/componentes/ui";
import { carregarCliente } from "../../carregar";

export const metadata = { title: "Outro risco" };

export default async function NovoRisco({ params }: PageProps<"/c/[cliente]/riscos/novo">) {
  const cliente = await carregarCliente(params);
  return (
    <>
      <Cabecalho
        titulo="Outro risco"
        descricao="Riscos que não estão ligados a uma operação, sistema ou operador do registro, como os da governança, das pessoas ou do ambiente físico."
        voltar={{ href: `/c/${cliente.id}/riscos`, rotulo: "Mapa de riscos" }}
      />
      <div className="painel max-w-2xl p-5">
        <Formulario acao={criarRiscoAvulso} rotulo="Criar risco" cancelar={`/c/${cliente.id}/riscos`}>
          <input type="hidden" name="cliente_id" value={cliente.id} />
          <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
            <Campo rotulo="Título do risco">
              <input name="titulo" className="campo" required placeholder="Ex.: Documentos de RH descartados no lixo comum" />
            </Campo>
            <Campo rotulo="Área">
              <input name="area" className="campo" />
            </Campo>
          </div>
          <CampoRisco titulo="Risco inerente" />
        </Formulario>
      </div>
    </>
  );
}
