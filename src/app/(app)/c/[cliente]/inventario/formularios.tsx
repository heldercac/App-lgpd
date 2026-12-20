import { Formulario } from "@/componentes/formulario";
import { CampoRisco } from "@/componentes/inventario";
import { Campo } from "@/componentes/ui";
import { AREAS, CRITICIDADES, FREQUENCIAS, HOSPEDAGENS, MEIOS, METODOS_TRANSFERENCIA, VOLUMES } from "@/lib/lgpd";
import { EXEMPLOS_PAPEL, PAPEIS_TERCEIRO, PERGUNTAS_PAPEL, papelDe, type Papel } from "@/lib/agentes";
import type { Compartilhamento, Fornecedor, Processo, Sistema } from "@/lib/tipos";
import { salvarCompartilhamento, salvarFornecedor, salvarSistema } from "@/app/(app)/acoes-inventario";

function Opcoes({ id, opcoes }: { id: string; opcoes: string[] }) {
  return (
    <datalist id={id}>
      {opcoes.map((o) => (
        <option key={o} value={o} />
      ))}
    </datalist>
  );
}

function Ocultos({ clienteId, id }: { clienteId: string; id?: string }) {
  return (
    <>
      <input type="hidden" name="cliente_id" value={clienteId} />
      {id && <input type="hidden" name="id" value={id} />}
    </>
  );
}

export function FormSistema({ clienteId, sistema: s }: { clienteId: string; sistema?: Sistema }) {
  return (
    <Formulario acao={salvarSistema} rotulo={s ? "Salvar alterações" : "Cadastrar sistema"} cancelar={`/c/${clienteId}/inventario/sistemas`}>
      <Ocultos clienteId={clienteId} id={s?.id} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo rotulo="Sistema, banco de dados ou repositório">
          <input name="nome" defaultValue={s?.nome} required className="campo" placeholder="Ex.: ERP, pasta do RH, arquivo físico" />
        </Campo>
        <Campo rotulo="Hospedagem">
          <input name="hospedagem" list="hospedagens" defaultValue={s?.hospedagem ?? ""} className="campo" />
          <Opcoes id="hospedagens" opcoes={HOSPEDAGENS} />
        </Campo>
        <Campo rotulo="Responsável pelo servidor ou ambiente">
          <input name="responsavel_ambiente" defaultValue={s?.responsavel_ambiente ?? ""} className="campo" />
        </Campo>
        <Campo rotulo="Responsável pela operação">
          <input name="responsavel_operacao" defaultValue={s?.responsavel_operacao ?? ""} className="campo" />
        </Campo>
        <Campo rotulo="Localização (país)" ajuda="País onde os dados ficam. Fora do Brasil é transferência internacional (art. 33).">
          <input name="localizacao" defaultValue={s?.localizacao ?? ""} className="campo" placeholder="Brasil" />
        </Campo>
        <Campo rotulo="Certificações ou selos">
          <input name="certificacoes" defaultValue={s?.certificacoes ?? ""} className="campo" placeholder="Ex.: ISO 27001, SOC 2" />
        </Campo>
      </div>
      <Campo rotulo="Observações">
        <textarea name="observacoes" defaultValue={s?.observacoes ?? ""} rows={2} className="campo" />
      </Campo>
      <CampoRisco valor={s} />
    </Formulario>
  );
}

/** Escolha do papel do terceiro, com as perguntas que ajudam a decidir. */
function CampoPapel({ valor }: { valor: Papel }) {
  return (
    <fieldset className="rounded-md border border-linha p-4">
      <legend className="px-1 text-[13px] font-semibold">Papel na LGPD</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {(Object.keys(PAPEIS_TERCEIRO) as Papel[]).map((p) => (
          <label
            key={p}
            className="cursor-pointer rounded-md border border-linha-forte bg-superficie p-3 text-[13px] has-[:checked]:border-marca has-[:checked]:bg-marca-clara"
          >
            <span className="flex items-center gap-2 font-medium">
              <input type="radio" name="papel" value={p} defaultChecked={valor === p} className="accent-marca" />
              {PAPEIS_TERCEIRO[p].rotulo}
              <span className="font-normal text-tinta-3">{PAPEIS_TERCEIRO[p].artigo}</span>
            </span>
            <span className="mt-1 block text-tinta-2">{PAPEIS_TERCEIRO[p].resumo}</span>
          </label>
        ))}
      </div>
      <details className="mt-3 text-[13px]">
        <summary className="cursor-pointer text-tinta-2">Como decidir</summary>
        <table className="mt-2 w-full text-[12.5px]">
          <thead>
            <tr className="text-left text-tinta-3">
              <th className="py-1 pr-2 font-medium">Pergunta</th>
              <th className="py-1 pr-2 font-medium">Operador</th>
              <th className="py-1 font-medium">Controlador</th>
            </tr>
          </thead>
          <tbody>
            {PERGUNTAS_PAPEL.map((q) => (
              <tr key={q.pergunta} className="border-t border-linha align-top">
                <td className="py-1 pr-2">{q.pergunta}</td>
                <td className="py-1 pr-2 text-tinta-2">{q.operador}</td>
                <td className="py-1 text-tinta-2">{q.controlador}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="mt-2 space-y-0.5 text-[12.5px] text-tinta-2">
          {(Object.keys(EXEMPLOS_PAPEL) as Papel[]).map((p) => (
            <li key={p}><span className="font-medium text-tinta">{PAPEIS_TERCEIRO[p].rotulo}:</span> {EXEMPLOS_PAPEL[p]}</li>
          ))}
        </ul>
        <p className="ajuda mt-2">Uma mesma empresa pode ser operadora num serviço e controladora em outro. Na dúvida, registre o papel de cada contrato separadamente.</p>
      </details>
    </fieldset>
  );
}

export function FormFornecedor({ clienteId, fornecedor: f }: { clienteId: string; fornecedor?: Fornecedor }) {
  return (
    <Formulario acao={salvarFornecedor} rotulo={f ? "Salvar alterações" : "Cadastrar"} cancelar={`/c/${clienteId}/inventario/fornecedores`}>
      <Ocultos clienteId={clienteId} id={f?.id} />
      <CampoPapel valor={f ? papelDe(f) : "operador"} />
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_180px]">
        <Campo rotulo="Empresa">
          <input name="nome" defaultValue={f?.nome} required className="campo" />
        </Campo>
        <Campo rotulo="Razão social">
          <input name="razao_social" defaultValue={f?.razao_social ?? ""} className="campo" />
        </Campo>
        <Campo rotulo="CNPJ">
          <input name="cnpj" defaultValue={f?.cnpj ?? ""} className="campo font-mono" />
        </Campo>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Campo rotulo="Área contratante">
          <input name="area" list="areas" defaultValue={f?.area ?? ""} className="campo" />
          <Opcoes id="areas" opcoes={AREAS} />
        </Campo>
        <Campo rotulo="Nº do contrato">
          <input name="contrato" defaultValue={f?.contrato ?? ""} className="campo" />
        </Campo>
        <Campo rotulo="Criticidade">
          <select name="criticidade" defaultValue={f?.criticidade ?? ""} className="campo">
            <option value="">Não avaliada</option>
            {CRITICIDADES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Campo>
      </div>
      <Campo rotulo="Objeto do contrato">
        <input name="objeto" defaultValue={f?.objeto ?? ""} className="campo" />
      </Campo>
      <div className="grid gap-4 sm:grid-cols-3">
        <Campo rotulo="Início">
          <input type="date" name="inicio" defaultValue={f?.inicio ?? ""} className="campo" />
        </Campo>
        <Campo rotulo="Prazo de vigência">
          <input name="vigencia" defaultValue={f?.vigencia ?? ""} className="campo" placeholder="Ex.: 12 meses" />
        </Campo>
        <Campo rotulo="Renovação">
          <input name="renovacao" defaultValue={f?.renovacao ?? ""} className="campo" placeholder="Automática, anual…" />
        </Campo>
      </div>
      <Campo rotulo="Dados pessoais tratados ou recebidos">
        <input name="tipos_dados" defaultValue={f?.tipos_dados ?? ""} className="campo" />
      </Campo>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo rotulo="Encarregado da empresa">
          <input name="encarregado_nome" defaultValue={f?.encarregado_nome ?? ""} className="campo" />
        </Campo>
        <Campo rotulo="E-mail do encarregado">
          <input type="email" name="encarregado_email" defaultValue={f?.encarregado_email ?? ""} className="campo" />
        </Campo>
      </div>
      <fieldset className="space-y-4 rounded-md border border-linha p-4">
        <legend className="px-1 text-[13px] font-semibold">Última verificação de conformidade</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <Campo rotulo="Tipo">
            <input name="qualificacao_tipo" list="qualificacoes" defaultValue={f?.qualificacao_tipo ?? ""} className="campo" />
            <Opcoes id="qualificacoes" opcoes={["Questionário", "Análise documental", "Auditoria", "Declaração do fornecedor"]} />
          </Campo>
          <Campo rotulo="Data">
            <input type="date" name="qualificacao_data" defaultValue={f?.qualificacao_data ?? ""} className="campo" />
          </Campo>
          <Campo rotulo="Resultado">
            <input name="qualificacao_resultado" list="resultados" defaultValue={f?.qualificacao_resultado ?? ""} className="campo" />
            <Opcoes id="resultados" opcoes={["Aprovado", "Aprovado com ressalvas", "Reprovado"]} />
          </Campo>
        </div>
      </fieldset>
      <Campo rotulo="Comentários e recomendações">
        <textarea name="comentarios" defaultValue={f?.comentarios ?? ""} rows={2} className="campo" />
      </Campo>
      <CampoRisco valor={f} />
    </Formulario>
  );
}

export function FormCompartilhamento({
  clienteId,
  compartilhamento: c,
  processos,
}: {
  clienteId: string;
  compartilhamento?: Compartilhamento;
  processos: Processo[];
}) {
  return (
    <Formulario acao={salvarCompartilhamento} rotulo={c ? "Salvar alterações" : "Registrar uso compartilhado"} cancelar={`/c/${clienteId}/inventario/compartilhamentos`}>
      <Ocultos clienteId={clienteId} id={c?.id} />
      <Campo rotulo="Operação de tratamento">
        <select name="processo_id" defaultValue={c?.processo_id ?? ""} className="campo">
          <option value="">Sem operação vinculada</option>
          {processos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.area} — {p.nome}
            </option>
          ))}
        </select>
      </Campo>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo rotulo="Origem do dado">
          <input name="origem" defaultValue={c?.origem ?? ""} className="campo" />
        </Campo>
        <Campo rotulo="Destinatário">
          <input name="destino" defaultValue={c?.destino} required className="campo" />
        </Campo>
      </div>
      <Campo rotulo="Dados compartilhados">
        <input name="dados" defaultValue={c?.dados ?? ""} className="campo" />
      </Campo>
      <div className="grid gap-4 sm:grid-cols-4">
        <Campo rotulo="Meio">
          <input name="meio" list="meios" defaultValue={c?.meio ?? ""} className="campo" />
          <Opcoes id="meios" opcoes={MEIOS} />
        </Campo>
        <Campo rotulo="Registros por envio">
          <input name="volume" list="volumes" defaultValue={c?.volume ?? ""} className="campo" />
          <Opcoes id="volumes" opcoes={VOLUMES} />
        </Campo>
        <Campo rotulo="Frequência">
          <input name="frequencia" list="frequencias" defaultValue={c?.frequencia ?? ""} className="campo" />
          <Opcoes id="frequencias" opcoes={FREQUENCIAS} />
        </Campo>
        <Campo rotulo="Método">
          <input name="metodo" list="metodos" defaultValue={c?.metodo ?? ""} className="campo" />
          <Opcoes id="metodos" opcoes={METODOS_TRANSFERENCIA} />
        </Campo>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13.5px]">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="dados_sensiveis" defaultChecked={c?.dados_sensiveis} className="accent-marca" />
          Inclui dado pessoal sensível
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="internacional" defaultChecked={c?.internacional} className="accent-marca" />
          Transferência internacional (tratado ou armazenado fora do Brasil, art. 33)
        </label>
      </div>
      <Campo rotulo="Observações">
        <textarea name="observacoes" defaultValue={c?.observacoes ?? ""} rows={2} className="campo" />
      </Campo>
      <CampoRisco valor={c} />
    </Formulario>
  );
}
