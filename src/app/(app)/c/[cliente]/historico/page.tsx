import Link from "next/link";
import { Cabecalho, Etiqueta, Vazio } from "@/componentes/ui";
import { listarHistorico } from "@/lib/dados/equipe";
import { OPERACOES, TABELAS_HISTORICO, rotuloCampo } from "@/lib/equipe";
import { carregarCliente } from "../carregar";

export const metadata = { title: "Histórico de alterações" };

const IGNORAR = new Set(["atualizado_em", "criado_em", "id", "cliente_id"]);

function quando(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
}

export default async function Historico({ params, searchParams }: { params: Promise<{ cliente: string }>; searchParams: Promise<{ tabela?: string }> }) {
  const cliente = await carregarCliente(params);
  const { tabela } = await searchParams;
  const todos = await listarHistorico(cliente.id);
  const registros = tabela ? todos.filter((r) => r.tabela === tabela) : todos;
  const tabelas = [...new Set(todos.map((r) => r.tabela))];

  return (
    <>
      <Cabecalho
        titulo="Histórico de alterações"
        descricao="Quem incluiu, alterou ou excluiu cada registro deste cliente, e quando. Serve de trilha para demonstrar a adoção das medidas (art. 6º, X). Guarda os nomes dos campos alterados, não os valores."
      />
      {tabelas.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2 text-[13px]">
          <Link href={`/c/${cliente.id}/historico`} className={!tabela ? "font-semibold" : "text-tinta-3 hover:text-tinta"}>
            Tudo ({todos.length})
          </Link>
          {tabelas.map((t) => (
            <Link key={t} href={`/c/${cliente.id}/historico?tabela=${t}`} className={tabela === t ? "font-semibold" : "text-tinta-3 hover:text-tinta"}>
              {TABELAS_HISTORICO[t]?.rotulo ?? t} ({todos.filter((r) => r.tabela === t).length})
            </Link>
          ))}
        </div>
      )}
      <div className="painel overflow-hidden">
        {registros.length === 0 ? (
          <Vazio>Nenhuma alteração registrada ainda.</Vazio>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th>Quando</th>
                <th>Quem</th>
                <th>O quê</th>
                <th>Registro</th>
                <th>Campos</th>
              </tr>
            </thead>
            <tbody>
              {registros.map((r) => {
                const t = TABELAS_HISTORICO[r.tabela];
                const rota = r.operacao !== "exclusao" && t?.rota ? `/c/${cliente.id}/${t.rota(r.registro_id)}` : r.tabela === "clientes" && r.operacao !== "exclusao" ? `/c/${cliente.id}` : null;
                const campos = r.campos.filter((c) => !IGNORAR.has(c));
                return (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap text-tinta-2">{quando(r.em)}</td>
                    <td>{r.usuario_nome ?? <span className="text-tinta-3">Sistema</span>}</td>
                    <td>
                      <Etiqueta tom={OPERACOES[r.operacao].tom}>{OPERACOES[r.operacao].rotulo}</Etiqueta>
                      <div className="mt-1 text-[12px] text-tinta-3">{t?.rotulo ?? r.tabela}</div>
                    </td>
                    <td>{rota ? <Link href={rota} className="hover:underline">{r.descricao ?? "Abrir"}</Link> : (r.descricao ?? "—")}</td>
                    <td className="max-w-[320px] text-[12.5px] text-tinta-2">{r.operacao === "alteracao" ? campos.map(rotuloCampo).join(", ") || "—" : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
