import { Formulario } from "@/componentes/formulario";
import { Cabecalho, Campo } from "@/componentes/ui";
import { registrarIncidente } from "@/app/(app)/acoes";
import { carregarCliente } from "../../carregar";

export const metadata = { title: "Registrar incidente" };

export default async function NovoIncidente({ params }: PageProps<"/c/[cliente]/incidentes/novo">) {
  const cliente = await carregarCliente(params);
  return (
    <>
      <Cabecalho
        titulo="Registrar incidente"
        descricao="Registre mesmo que não precise ser comunicado. O registro de incidentes deve ser mantido por no mínimo 5 anos."
        voltar={{ href: `/c/${cliente.id}/incidentes`, rotulo: "Incidentes" }}
      />
      <div className="max-w-2xl">
        <Formulario acao={registrarIncidente} rotulo="Registrar" cancelar={`/c/${cliente.id}/incidentes`}>
          <input type="hidden" name="cliente_id" value={cliente.id} />
          <Campo rotulo="O que aconteceu, em uma linha">
            <input name="titulo" required className="campo" />
          </Campo>
          <Campo rotulo="Descrição">
            <textarea name="descricao" rows={4} className="campo" placeholder="Como foi descoberto, o que foi exposto, medidas já tomadas." />
          </Campo>
          <div className="grid gap-4 sm:grid-cols-3">
            <Campo rotulo="Data do conhecimento" ajuda="Conta o prazo de 3 dias úteis.">
              <input name="detectado_em" type="date" defaultValue={new Date().toISOString().slice(0, 10)} className="campo" />
            </Campo>
            <Campo rotulo="Gravidade">
              <select name="gravidade" defaultValue="media" className="campo">
                <option value="baixa">Baixa</option>
                <option value="media">Média</option>
                <option value="alta">Alta</option>
              </select>
            </Campo>
            <Campo rotulo="Titulares afetados">
              <input name="titulares_afetados" type="number" min={0} className="campo" placeholder="Estimativa" />
            </Campo>
          </div>
          <Campo rotulo="Dados afetados">
            <input name="dados_afetados" className="campo" placeholder="Ex.: nome, CPF, dados de saúde" />
          </Campo>
        </Formulario>
      </div>
    </>
  );
}
