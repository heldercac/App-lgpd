import Link from "next/link";
import { Cabecalho, Etiqueta, Indicador, Prazo, Secao, Vazio, tomRisco } from "@/componentes/ui";
import { listarAcoes, listarClientes, listarIncidentes, listarProcessos, listarSolicitacoes } from "@/lib/dados";
import { ROTULOS, diasAte, formatarDataCurta } from "@/lib/lgpd";
import { proximoPrazo } from "@/lib/ocorrencias";

export const metadata = { title: "Painel" };

interface Pendencia {
  data: string;
  tipo: string;
  descricao: string;
  cliente: string;
  href: string;
}

export default async function Painel() {
  const [clientes, solicitacoes, incidentes, acoes] = await Promise.all([
    listarClientes(),
    listarSolicitacoes(),
    listarIncidentes(),
    listarAcoes(),
  ]);
  const processosPorCliente = await Promise.all(clientes.map((c) => listarProcessos(c.id)));

  const nomeCliente = new Map(clientes.map((c) => [c.id, c.nome_fantasia ?? c.razao_social]));

  const solicitacoesAbertas = solicitacoes.filter((s) => s.situacao === "recebida" || s.situacao === "em_analise");
  const incidentesAbertos = incidentes.filter((i) => i.situacao !== "encerrado");
  const acoesAbertas = acoes.filter((a) => a.situacao !== "concluida");
  const acoesAtrasadas = acoesAbertas.filter((a) => a.prazo && diasAte(a.prazo) < 0);
  const urgentes = solicitacoesAbertas.filter((s) => diasAte(s.prazo_em) <= 3);

  const pendencias: Pendencia[] = [
    ...solicitacoesAbertas.map((s) => ({
      data: s.prazo_em,
      tipo: "Titular",
      descricao: `${s.tipo} — ${s.titular_nome}`,
      cliente: nomeCliente.get(s.cliente_id) ?? "",
      href: `/c/${s.cliente_id}/titulares/${s.id}`,
    })),
    ...incidentesAbertos.flatMap((i) => {
      const p = proximoPrazo(i);
      return p
        ? [{ data: p.data.toISOString(), tipo: p.rotulo.startsWith("Comunicação") ? "ANPD" : "Ocorrência", descricao: `${p.rotulo}: ${i.titulo}`, cliente: nomeCliente.get(i.cliente_id) ?? "", href: `/c/${i.cliente_id}/incidentes/${i.id}` }]
        : !i.tipo
          ? [{ data: i.detectado_em, tipo: "Ocorrência", descricao: `Classificar relato: ${i.titulo}`, cliente: nomeCliente.get(i.cliente_id) ?? "", href: `/c/${i.cliente_id}/incidentes/${i.id}` }]
          : [];
    }),
    ...acoesAbertas
      .filter((a) => a.prazo)
      .map((a) => ({
        data: a.prazo!,
        tipo: "Ação",
        descricao: a.titulo,
        cliente: nomeCliente.get(a.cliente_id) ?? "",
        href: `/c/${a.cliente_id}/plano`,
      })),
  ]
    .filter((p) => diasAte(p.data) <= 14)
    .sort((a, b) => a.data.localeCompare(b.data));

  const hoje = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return (
    <>
      <Cabecalho titulo="Painel" descricao={<span className="first-letter:uppercase">{hoje}</span>} />

      <div className="mb-9 flex flex-wrap gap-y-4">
        <Indicador valor={clientes.filter((c) => c.situacao !== "pausado").length} rotulo="clientes ativos" href="/clientes" />
        <Indicador valor={solicitacoesAbertas.length} rotulo="requerimentos em aberto" />
        <Indicador valor={urgentes.length} rotulo="vencem em até 3 dias" tom={urgentes.length ? "perigo" : undefined} />
        <Indicador valor={incidentesAbertos.length} rotulo="incidentes e não conformidades abertos" tom={incidentesAbertos.length ? "alerta" : undefined} />
        <Indicador valor={acoesAtrasadas.length} rotulo="ações atrasadas" tom={acoesAtrasadas.length ? "alerta" : undefined} />
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Secao titulo="Próximos 14 dias">
          <div className="painel overflow-hidden">
            {pendencias.length === 0 ? (
              <Vazio>Nenhum prazo nas próximas duas semanas.</Vazio>
            ) : (
              <table className="tabela">
                <thead>
                  <tr>
                    <th className="w-[88px]">Data</th>
                    <th className="w-[70px]">Tipo</th>
                    <th>Pendência</th>
                    <th className="w-[120px] text-right">Prazo</th>
                  </tr>
                </thead>
                <tbody>
                  {pendencias.map((p, i) => (
                    <tr key={i}>
                      <td className="text-tinta-2">{formatarDataCurta(p.data)}</td>
                      <td>
                        <span className="text-[12px] text-tinta-3">{p.tipo}</span>
                      </td>
                      <td>
                        <Link href={p.href} className="hover:underline">
                          {p.descricao}
                        </Link>
                        <div className="text-[12px] text-tinta-3">{p.cliente}</div>
                      </td>
                      <td className="text-right">
                        <Prazo data={p.data} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Secao>

        <Secao titulo="Clientes" acao={<Link href="/clientes" className="text-[13px] text-tinta-3 hover:text-tinta">ver todos</Link>}>
          <div className="painel overflow-hidden">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th className="text-right">Processos</th>
                  <th className="w-[130px]">Plano de ação</th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((c, i) => {
                  const doCliente = acoes.filter((a) => a.cliente_id === c.id);
                  const concluidas = doCliente.filter((a) => a.situacao === "concluida").length;
                  const pct = doCliente.length ? Math.round((concluidas / doCliente.length) * 100) : 0;
                  const altoRisco = processosPorCliente[i].filter((p) => p.risco === "alto").length;
                  return (
                    <tr key={c.id}>
                      <td>
                        <Link href={`/c/${c.id}`} className="font-medium hover:underline">
                          {c.nome_fantasia ?? c.razao_social}
                        </Link>
                        <div className="text-[12px] text-tinta-3">{ROTULOS.situacaoCliente[c.situacao]}</div>
                      </td>
                      <td className="text-right">
                        {processosPorCliente[i].length}
                        {altoRisco > 0 && (
                          <div className="mt-0.5">
                            <Etiqueta tom={tomRisco("alto")}>{altoRisco} alto risco</Etiqueta>
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-lateral">
                            <div className="h-full bg-marca" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="w-9 text-right text-[12px] text-tinta-2">{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Secao>
      </div>
    </>
  );
}
