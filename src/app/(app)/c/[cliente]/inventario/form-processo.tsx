import { Formulario } from "@/componentes/formulario";
import { Campo } from "@/componentes/ui";
import { AREAS, BASES_LEGAIS, CATEGORIAS_TITULARES } from "@/lib/lgpd";
import type { Processo } from "@/lib/tipos";
import { salvarProcesso } from "@/app/(app)/acoes";

const DADOS_COMUNS = ["Nome", "CPF", "RG", "E-mail", "Telefone", "Endereço", "Dados bancários", "Imagem (CFTV)", "Localização"];

function Marcadores({ nome, opcoes, marcados }: { nome: string; opcoes: string[]; marcados: string[] }) {
  const extras = marcados.filter((m) => !opcoes.includes(m));
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {opcoes.map((o) => (
          <label
            key={o}
            className="cursor-pointer rounded-campo border border-linha-forte bg-superficie px-2 py-1 text-[13px] text-tinta-2 has-[:checked]:border-marca has-[:checked]:bg-marca-clara has-[:checked]:text-marca"
          >
            <input type="checkbox" name={nome} value={o} defaultChecked={marcados.includes(o)} className="sr-only" />
            {o}
          </label>
        ))}
      </div>
      <input name={`${nome}_outros`} defaultValue={extras.join(", ")} placeholder="Outros, separados por vírgula" className="campo mt-2" />
    </div>
  );
}

export function FormProcesso({ clienteId, processo }: { clienteId: string; processo?: Processo }) {
  const p = processo;
  return (
    <Formulario acao={salvarProcesso} rotulo={p ? "Salvar alterações" : "Adicionar ao inventário"} cancelar={`/c/${clienteId}/inventario`}>
      <input type="hidden" name="cliente_id" value={clienteId} />
      {p && <input type="hidden" name="id" value={p.id} />}

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Campo rotulo="Processo ou atividade">
          <input name="nome" defaultValue={p?.nome} required className="campo" placeholder="Ex.: Folha de pagamento" />
        </Campo>
        <Campo rotulo="Área">
          <input name="area" list="areas" defaultValue={p?.area} required className="campo" />
          <datalist id="areas">
            {AREAS.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </Campo>
      </div>

      <Campo rotulo="Finalidade" ajuda="Para que os dados são usados. Seja específico (art. 6º, I).">
        <textarea name="finalidade" defaultValue={p?.finalidade} required rows={2} className="campo" />
      </Campo>

      <Campo rotulo="Base legal">
        <select name="base_legal" defaultValue={p?.base_legal ?? ""} required className="campo">
          <option value="" disabled>
            Selecione…
          </option>
          {BASES_LEGAIS.map((b) => (
            <option key={b.valor} value={b.valor}>
              {b.rotulo} — {b.artigo}
            </option>
          ))}
        </select>
      </Campo>

      <div>
        <span className="legenda">Titulares</span>
        <Marcadores nome="categorias_titulares" opcoes={CATEGORIAS_TITULARES} marcados={p?.categorias_titulares ?? []} />
      </div>

      <div>
        <span className="legenda">Dados pessoais tratados</span>
        <Marcadores nome="dados_pessoais" opcoes={DADOS_COMUNS} marcados={p?.dados_pessoais ?? []} />
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13.5px]">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="dados_sensiveis" defaultChecked={p?.dados_sensiveis} className="accent-marca" />
          Envolve dados sensíveis (saúde, biometria, religião etc. — art. 5º, II)
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="transferencia_internacional" defaultChecked={p?.transferencia_internacional} className="accent-marca" />
          Há transferência internacional
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo rotulo="Compartilhado com">
          <input name="compartilhamento" defaultValue={p?.compartilhamento ?? ""} className="campo" placeholder="Ex.: Contabilidade, plano de saúde" />
        </Campo>
        <Campo rotulo="Prazo de retenção">
          <input name="retencao" defaultValue={p?.retencao ?? ""} className="campo" placeholder="Ex.: 5 anos após o desligamento" />
        </Campo>
        <Campo rotulo="Responsável no cliente">
          <input name="responsavel" defaultValue={p?.responsavel ?? ""} className="campo" />
        </Campo>
        <Campo rotulo="Risco">
          <select name="risco" defaultValue={p?.risco ?? "medio"} className="campo">
            <option value="baixo">Baixo</option>
            <option value="medio">Médio</option>
            <option value="alto">Alto</option>
          </select>
        </Campo>
      </div>
    </Formulario>
  );
}
