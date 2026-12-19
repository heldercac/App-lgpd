import type { CampoFase, Resposta } from "@/lib/ocorrencias";
import { Campo } from "@/componentes/ui";

/** Campo de uma fase, preenchido com a resposta já gravada. */
export function CampoDaFase({ c, valor, bloqueado }: { c: CampoFase; valor: Resposta | undefined; bloqueado?: boolean }) {
  const texto = typeof valor === "string" ? valor : "";
  switch (c.tipo) {
    case "confirma":
      return (
        <label className="flex items-start gap-2.5 text-[13.5px]">
          <input type="checkbox" name={c.id} defaultChecked={valor === true} disabled={bloqueado} className="mt-0.5 accent-marca" />
          <span>
            {c.rotulo}
            {c.ajuda && <span className="ajuda mt-0.5 block">{c.ajuda}</span>}
          </span>
        </label>
      );
    case "escolha":
      return (
        <Campo rotulo={c.rotulo} ajuda={c.ajuda}>
          <select name={c.id} defaultValue={texto} disabled={bloqueado} className="campo">
            <option value="">Selecione</option>
            {c.opcoes.map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}
          </select>
        </Campo>
      );
    case "marcar": {
      const marcados = Array.isArray(valor) ? valor : [];
      return (
        <fieldset>
          <legend className="legenda">{c.rotulo}</legend>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {c.opcoes.map((o) => (
              <label key={o.valor} className="flex items-start gap-2 text-[13.5px]">
                <input type="checkbox" name={c.id} value={o.valor} defaultChecked={marcados.includes(o.valor)} disabled={bloqueado} className="mt-0.5 accent-marca" />
                {o.rotulo}
              </label>
            ))}
          </div>
          {c.ajuda && <p className="ajuda mt-1">{c.ajuda}</p>}
        </fieldset>
      );
    }
    case "porques": {
      const lista = Array.isArray(valor) ? valor : [];
      return (
        <fieldset>
          <legend className="legenda">{c.rotulo}</legend>
          {c.ajuda && <p className="ajuda mb-2">{c.ajuda}</p>}
          <div className="space-y-1.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-16 shrink-0 text-[12.5px] text-tinta-3">{i + 1}º por quê</span>
                <input name={c.id} defaultValue={lista[i] ?? ""} disabled={bloqueado} className="campo" />
              </div>
            ))}
          </div>
        </fieldset>
      );
    }
    case "area":
      return (
        <Campo rotulo={c.rotulo} ajuda={c.ajuda}>
          <textarea name={c.id} rows={3} defaultValue={texto} disabled={bloqueado} className="campo" />
        </Campo>
      );
    default:
      return (
        <Campo rotulo={c.rotulo} ajuda={c.ajuda}>
          <input
            name={c.id}
            type={c.tipo === "data" ? "date" : c.tipo === "numero" ? "number" : "text"}
            min={c.tipo === "numero" ? 0 : undefined}
            defaultValue={texto}
            disabled={bloqueado}
            className="campo"
          />
        </Campo>
      );
  }
}
