import { salvarAcaoEducativa } from "@/app/(app)/acoes-educacao";
import { Formulario } from "@/componentes/formulario";
import { Marcadores } from "@/componentes/inventario";
import { Campo } from "@/componentes/ui";
import { METODOS_EFICACIA, MODALIDADES, RESULTADOS_EFICACIA, SITUACOES_ACAO, TEMAS, TIPOS_ACAO, escreverParticipantes } from "@/lib/acoes-educativas";
import type { AcaoEducativa, TipoAcaoEducativa } from "@/lib/tipos";

const opcao =
  "cursor-pointer rounded-campo border border-linha-forte bg-superficie px-2.5 py-1.5 text-[13px] text-tinta-2 has-[:checked]:border-marca has-[:checked]:bg-marca-clara has-[:checked]:text-marca";

function Bloco({ titulo, ajuda, children }: { titulo: string; ajuda?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 border-t border-linha pt-5 first:border-t-0 first:pt-0">
      <div>
        <h2 className="text-[14.5px] font-semibold">{titulo}</h2>
        {ajuda && <p className="ajuda mt-0.5">{ajuda}</p>}
      </div>
      {children}
    </section>
  );
}

export function EditorAcaoEducativa({
  clienteId,
  acao,
  areasDoRegistro,
  padrao,
  cancelar,
}: {
  clienteId: string;
  acao: AcaoEducativa | null;
  areasDoRegistro: string[];
  padrao?: { tipo?: TipoAcaoEducativa; areas?: string[]; temas?: string[] };
  cancelar: string;
}) {
  const a = acao;
  const tipo = a?.tipo ?? padrao?.tipo ?? "especifica";
  const presentes = a?.participantes.filter((p) => p.presente) ?? [];
  const ausentes = a?.participantes.filter((p) => !p.presente) ?? [];
  return (
    <Formulario acao={salvarAcaoEducativa} rotulo="Salvar" cancelar={cancelar}>
      {a && <input type="hidden" name="id" value={a.id} />}
      <input type="hidden" name="cliente_id" value={clienteId} />
      <div className="painel space-y-7 p-6">
        <Bloco titulo="Tipo de ação">
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(TIPOS_ACAO) as TipoAcaoEducativa[]).map((t) => (
              <label key={t} className={opcao}>
                <input type="radio" name="tipo" value={t} defaultChecked={tipo === t} className="sr-only" />
                <span className="font-medium text-tinta">{TIPOS_ACAO[t].rotulo}</span>
                <span className="block text-[12.5px] text-tinta-3">{TIPOS_ACAO[t].ajuda}</span>
              </label>
            ))}
          </div>
        </Bloco>

        <Bloco titulo="Identificação">
          <Campo rotulo="Título" ajuda="Em branco, o sistema usa o tipo e as áreas.">
            <input name="titulo" defaultValue={a?.titulo ?? ""} className="campo" placeholder="Ex.: Reciclagem anual do RH" />
          </Campo>
          <div className="grid gap-4 sm:grid-cols-4">
            <Campo rotulo="Situação">
              <select name="situacao" defaultValue={a?.situacao ?? "planejada"} className="campo">
                {Object.entries(SITUACOES_ACAO).map(([v, s]) => (
                  <option key={v} value={v}>{s.rotulo}</option>
                ))}
              </select>
            </Campo>
            <Campo rotulo="Data">
              <input type="date" name="data" defaultValue={a?.data ?? ""} className="campo" />
            </Campo>
            <Campo rotulo="Duração (minutos)">
              <input type="number" min={1} name="duracao_min" defaultValue={a?.duracao_min ?? ""} className="campo" />
            </Campo>
            <Campo rotulo="Modalidade">
              <select name="modalidade" defaultValue={a?.modalidade ?? "presencial"} className="campo">
                {Object.entries(MODALIDADES).map(([v, r]) => (
                  <option key={v} value={v}>{r}</option>
                ))}
              </select>
            </Campo>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Conduzida por" ajuda="Encarregado, consultoria, TI, liderança da área.">
              <input name="instrutor" defaultValue={a?.instrutor ?? ""} className="campo" />
            </Campo>
            <Campo rotulo="Material (link ou local)" ajuda="Apresentação, vídeo ou arquivo usado.">
              <input name="material_url" defaultValue={a?.material_url ?? ""} className="campo" />
            </Campo>
          </div>
        </Bloco>

        <Bloco titulo="Áreas e temas" ajuda="As áreas vêm do registro das operações. Nenhuma marcada vale para todas as áreas.">
          <div>
            <span className="legenda">Áreas</span>
            <Marcadores nome="areas" opcoes={areasDoRegistro} marcados={a?.areas ?? padrao?.areas ?? []} />
          </div>
          <Campo rotulo="Público" ajuda="Cargos ou funções convocados.">
            <input name="publico" defaultValue={a?.publico ?? ""} className="campo" placeholder="Ex.: analistas de RH e recepção" />
          </Campo>
          <div>
            <span className="legenda">Temas</span>
            <Marcadores nome="temas" opcoes={TEMAS.map((t) => ({ valor: t.id, rotulo: t.rotulo }))} marcados={a?.temas ?? padrao?.temas ?? []} outros={false} />
          </div>
        </Bloco>

        <Bloco
          titulo="Pauta"
          ajuda="Em branco, o sistema monta a pauta com os temas escolhidos; no tema “Operações de tratamento da área”, usa o registro das áreas marcadas. Aceita títulos com ###, listas com “-” e **negrito**."
        >
          <textarea name="conteudo" defaultValue={a?.conteudo ?? ""} rows={10} className="campo font-mono text-[12.5px]" />
        </Bloco>

        <Bloco titulo="Participantes" ajuda="Um por linha: nome; área; nota de 0 a 10 (opcional). Registre só nome e área, o suficiente para comprovar a participação (art. 6º, III).">
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Presentes">
              <textarea name="presentes" defaultValue={escreverParticipantes(presentes)} rows={6} className="campo" placeholder={"Ana Lima; Recursos Humanos; 8\nCarlos Souza; Portaria"} />
            </Campo>
            <Campo rotulo="Convocados que faltaram">
              <textarea name="ausentes" defaultValue={escreverParticipantes(ausentes)} rows={6} className="campo" />
            </Campo>
          </div>
          <label className="flex items-center gap-2 text-[13.5px]">
            <input type="checkbox" name="confidencialidade" defaultChecked={a?.confidencialidade ?? false} /> Os presentes reafirmaram o compromisso de confidencialidade
          </label>
        </Bloco>

        <Bloco titulo="Avaliação de eficácia" ajuda="Regra do programa: 30 dias após a ação, verificar se as pessoas aplicam o que foi orientado. Comunicados não precisam.">
          <div className="grid gap-4 sm:grid-cols-3">
            <Campo rotulo="Prevista para" ajuda="Em branco: 30 dias após a data.">
              <input type="date" name="eficacia_prevista" defaultValue={a?.eficacia_prevista ?? ""} className="campo" />
            </Campo>
            <Campo rotulo="Avaliada em">
              <input type="date" name="eficacia_em" defaultValue={a?.eficacia_em ?? ""} className="campo" />
            </Campo>
            <Campo rotulo="Como foi avaliada">
              <input name="eficacia_metodo" list="metodos-eficacia" defaultValue={a?.eficacia_metodo ?? ""} className="campo" />
              <datalist id="metodos-eficacia">
                {METODOS_EFICACIA.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </Campo>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className={opcao}>
              <input type="radio" name="eficacia_resultado" value="" defaultChecked={!a?.eficacia_resultado} className="sr-only" />
              Ainda não avaliada
            </label>
            {Object.entries(RESULTADOS_EFICACIA).map(([v, r]) => (
              <label key={v} className={opcao} title={r.ajuda}>
                <input type="radio" name="eficacia_resultado" value={v} defaultChecked={a?.eficacia_resultado === v} className="sr-only" />
                {r.rotulo}
              </label>
            ))}
          </div>
          <Campo rotulo="Observações">
            <textarea name="eficacia_observacao" defaultValue={a?.eficacia_observacao ?? ""} rows={2} className="campo" />
          </Campo>
        </Bloco>
      </div>
    </Formulario>
  );
}
