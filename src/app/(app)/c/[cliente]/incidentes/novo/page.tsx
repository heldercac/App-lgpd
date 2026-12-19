import { Formulario } from "@/componentes/formulario";
import { Cabecalho, Campo } from "@/componentes/ui";
import { registrarOcorrencia } from "@/app/(app)/acoes-ocorrencias";
import { carregarCliente } from "../../carregar";

export const metadata = { title: "Registrar ocorrência" };

export default async function NovaOcorrencia({ params, searchParams }: PageProps<"/c/[cliente]/incidentes/novo">) {
  const cliente = await carregarCliente(params);
  const sp = await searchParams;
  const tipo = sp.tipo === "nao_conformidade" ? "nao_conformidade" : sp.tipo === "triagem" ? "" : "incidente";
  const base = `/c/${cliente.id}/incidentes`;
  return (
    <>
      <Cabecalho
        titulo="Registrar ocorrência"
        descricao="Registre mesmo que pareça não precisar de comunicação: a análise acontece nas fases seguintes e o registro é guardado por no mínimo 5 anos (Res. CD/ANPD nº 15/2024, art. 10)."
        voltar={{ href: base, rotulo: "Incidentes e não conformidades" }}
      />
      <div className="max-w-2xl">
        <Formulario acao={registrarOcorrencia} rotulo="Registrar e abrir" cancelar={base}>
          <input type="hidden" name="cliente_id" value={cliente.id} />
          <Campo rotulo="Tipo">
            <select name="tipo" defaultValue={tipo} className="campo">
              <option value="incidente">Incidente de segurança: dados pessoais expostos, perdidos, alterados ou acessados sem autorização</option>
              <option value="nao_conformidade">Não conformidade: descumprimento de política, procedimento ou da lei, sem incidente</option>
              <option value="">Ainda não sei: deixar para a triagem do encarregado</option>
            </select>
          </Campo>
          <Campo rotulo="O que aconteceu, em uma linha">
            <input name="titulo" required className="campo" />
          </Campo>
          <Campo rotulo="Descrição">
            <textarea name="descricao" rows={4} className="campo" placeholder="Como foi descoberto, o que foi exposto, medidas já tomadas." />
          </Campo>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Data do conhecimento" ajuda="Conta o prazo de 3 dias úteis para comunicar.">
              <input name="detectado_em" type="date" defaultValue={new Date().toISOString().slice(0, 10)} className="campo" />
            </Campo>
            <Campo rotulo="Quem relatou">
              <input name="relatado_por" className="campo" placeholder="Nome ou área" />
            </Campo>
          </div>
        </Formulario>
      </div>
    </>
  );
}
