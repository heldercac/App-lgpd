import Link from "next/link";
import { Plus } from "lucide-react";
import { Cabecalho, Etiqueta, Indicador, Secao, Vazio } from "@/componentes/ui";
import { listarProcessos } from "@/lib/dados";
import { acoesEducativas } from "@/lib/dados/inventario";
import { ROTULO_EFICACIA, SITUACOES_ACAO, SITUACOES_COBERTURA, TIPOS_ACAO, br, coberturaPorArea, presenca, situacaoEficacia, somarMeses } from "@/lib/acoes-educativas";
import { diaDe } from "@/lib/relatorio-mensal";
import { carregarCliente } from "../carregar";

export const metadata = { title: "Ações educativas" };

export default async function AcoesEducativas({ params }: PageProps<"/c/[cliente]/acoes-educativas">) {
  const cliente = await carregarCliente(params);
  const [lista, processos] = await Promise.all([acoesEducativas.listar(cliente.id), listarProcessos(cliente.id)]);
  const hoje = diaDe(new Date());
  const base = `/c/${cliente.id}/acoes-educativas`;
  const cobertura = coberturaPorArea(processos, lista, hoje);
  const emDia = cobertura.filter((c) => c.situacao === "em_dia" || c.situacao === "proxima").length;
  const umAno = somarMeses(hoje, -12);
  const recentes = lista.filter((a) => a.situacao === "realizada" && a.data && a.data >= umAno && a.data <= hoje);
  const pessoas = recentes.reduce((s, a) => s + presenca(a).presentes, 0);
  const eficaciaVencida = lista.filter((a) => situacaoEficacia(a, hoje) === "vencida").length;
  const ordenadas = [...lista].sort((x, y) => (y.data ?? "").localeCompare(x.data ?? ""));

  return (
    <>
      <Cabecalho
        titulo="Ações educativas"
        descricao="Orientação de funcionários e contratados sobre a proteção de dados pessoais (art. 41, § 2º, III) e ações educativas do programa de governança (art. 50). Regra adotada: cada área do registro das operações recebe ao menos uma ação a cada 12 meses, e a eficácia é avaliada 30 dias depois."
        acoes={
          <Link href={`${base}/novo`} className="botao">
            <Plus size={15} /> Nova ação
          </Link>
        }
      />

      <div className="painel mb-6 grid grid-cols-2 gap-y-4 px-5 py-4 md:grid-cols-4">
        <Indicador valor={cobertura.length ? `${emDia}/${cobertura.length}` : "—"} rotulo="Áreas em dia" tom={emDia < cobertura.length ? "alerta" : undefined} />
        <Indicador valor={recentes.length} rotulo="Ações realizadas em 12 meses" />
        <Indicador valor={pessoas} rotulo="Presenças em 12 meses" />
        <Indicador valor={eficaciaVencida} rotulo="Avaliações de eficácia vencidas" tom={eficaciaVencida ? "perigo" : undefined} />
      </div>

      <Secao titulo="Cobertura das áreas">
        <div className="painel overflow-x-auto">
          {cobertura.length === 0 ? (
            <Vazio>As áreas vêm do registro das operações. Cadastre as operações para acompanhar a cobertura.</Vazio>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th>Área</th>
                  <th>Operações</th>
                  <th>Última ação</th>
                  <th>Próxima até</th>
                  <th>Situação</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cobertura.map((c) => (
                  <tr key={c.area}>
                    <td className="font-medium">{c.area}</td>
                    <td>
                      {c.operacoes}
                      {c.sensiveis > 0 && <span className="text-tinta-3"> · {c.sensiveis} com dado sensível</span>}
                    </td>
                    <td>{c.ultima ? <Link href={`${base}/${c.ultima.id}`} className="link">{br(c.ultima.data)} · {TIPOS_ACAO[c.ultima.tipo].rotulo}</Link> : "—"}</td>
                    <td>{c.ultima ? br(c.proxima) : "Imediata"}</td>
                    <td>
                      <Etiqueta tom={SITUACOES_COBERTURA[c.situacao].tom}>{SITUACOES_COBERTURA[c.situacao].rotulo}</Etiqueta>
                    </td>
                    <td className="text-right whitespace-nowrap">
                      {c.planejada ? (
                        <Link href={`${base}/${c.planejada.id}`} className="link">Planejada para {br(c.planejada.data)}</Link>
                      ) : c.situacao !== "em_dia" ? (
                        <Link href={`${base}/novo?tipo=${c.ultima ? "reciclagem" : "integracao"}&area=${encodeURIComponent(c.area)}`} className="link">Planejar</Link>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Secao>

      <Secao titulo="Ações registradas">
        <div className="painel overflow-x-auto">
          {ordenadas.length === 0 ? (
            <Vazio>Nenhuma ação educativa registrada.</Vazio>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Ação</th>
                  <th>Áreas</th>
                  <th>Presença</th>
                  <th>Situação</th>
                  <th>Eficácia</th>
                </tr>
              </thead>
              <tbody>
                {ordenadas.map((a) => {
                  const p = presenca(a);
                  const ef = ROTULO_EFICACIA[situacaoEficacia(a, hoje)];
                  return (
                    <tr key={a.id}>
                      <td className="whitespace-nowrap">{br(a.data)}</td>
                      <td className="max-w-[280px]">
                        <Link href={`${base}/${a.id}`} className="font-medium hover:underline">{a.titulo}</Link>
                        <div className="text-[12px] text-tinta-3">{TIPOS_ACAO[a.tipo].rotulo}</div>
                      </td>
                      <td className="max-w-[220px] text-[13px]">{a.areas.length ? a.areas.join(", ") : "Todas"}</td>
                      <td>{p.total ? `${p.presentes}/${p.total}` : "—"}</td>
                      <td>
                        <Etiqueta tom={SITUACOES_ACAO[a.situacao].tom}>{SITUACOES_ACAO[a.situacao].rotulo}</Etiqueta>
                      </td>
                      <td>{ef.rotulo === "—" ? "—" : <Etiqueta tom={ef.tom}>{ef.rotulo}</Etiqueta>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Secao>
    </>
  );
}
