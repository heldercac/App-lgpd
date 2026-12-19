import { Campo } from "@/componentes/ui";
import type { Parametro } from "@/lib/documentos/modelos";

/** Campos de parâmetros de um modelo, já preenchidos com os valores conhecidos. */
export function CamposParametros({ parametros, valores }: { parametros: Parametro[]; valores: Record<string, string> }) {
  return (
    <>
      {parametros.map((p) => (
        <Campo key={p.id} rotulo={p.rotulo} ajuda={p.ajuda}>
          {p.tipo === "area" ? (
            <textarea name={`p_${p.id}`} rows={4} className="campo" defaultValue={valores[p.id] ?? p.padrao ?? ""} />
          ) : (
            <input name={`p_${p.id}`} className="campo" defaultValue={valores[p.id] ?? p.padrao ?? ""} />
          )}
        </Campo>
      ))}
    </>
  );
}

/** Junta os parâmetros já usados em outros documentos do cliente (o mais recente vence). */
export function parametrosConhecidos(docs: { parametros: Record<string, string>; atualizado_em: string }[]) {
  const r: Record<string, string> = {};
  for (const d of [...docs].sort((a, b) => a.atualizado_em.localeCompare(b.atualizado_em)))
    for (const [k, v] of Object.entries(d.parametros ?? {})) if (v) r[k] = v;
  return r;
}
