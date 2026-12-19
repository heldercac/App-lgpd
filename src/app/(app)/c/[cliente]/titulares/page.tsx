import Link from "next/link";
import { Plus } from "lucide-react";
import { Cabecalho, Etiqueta, Prazo, Vazio } from "@/componentes/ui";
import { listarSolicitacoes } from "@/lib/dados";
import { ROTULOS, formatarData } from "@/lib/lgpd";
import { carregarCliente } from "../carregar";
import { TOM_SOLICITACAO } from "./tons";

export const metadata = { title: "Requerimentos de titulares" };


export default async function Titulares({ params, searchParams }: PageProps<"/c/[cliente]/titulares">) {
  const cliente = await carregarCliente(params);
  const { ver } = await searchParams;
  const todas = await listarSolicitacoes(cliente.id);
  const abertas = todas.filter((s) => s.situacao === "recebida" || s.situacao === "em_analise");
  const mostrarTodas = ver === "todas";
  const lista = mostrarTodas ? todas : abertas.sort((a, b) => a.prazo_em.localeCompare(b.prazo_em));
  const base = `/c/${cliente.id}/titulares`;

  const aba = (ativa: boolean) =>
    `border-b-2 px-1 pb-2 text-[13.5px] ${ativa ? "border-marca font-medium text-tinta" : "border-transparent text-tinta-3 hover:text-tinta"}`;

  return (
    <>
      <Cabecalho
        titulo="Requerimentos de titulares"
        descricao="Pedidos feitos com base no art. 18. A resposta completa deve sair em até 15 dias do recebimento."
        acoes={
          <Link href={`${base}/nova`} className="botao">
            <Plus size={15} /> Registrar requerimento
          </Link>
        }
      />

      <div className="mb-4 flex gap-5 border-b border-linha">
        <Link href={base} className={aba(!mostrarTodas)}>
          Em aberto <span className="text-tinta-3">{abertas.length}</span>
        </Link>
        <Link href={`${base}?ver=todas`} className={aba(mostrarTodas)}>
          Todas <span className="text-tinta-3">{todas.length}</span>
        </Link>
      </div>

      <div className="painel overflow-hidden">
        {lista.length === 0 ? (
          <Vazio>{mostrarTodas ? "Nenhum requerimento registrado." : "Nenhum requerimento em aberto."}</Vazio>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th className="w-[110px]">Protocolo</th>
                <th>Titular</th>
                <th>Pedido</th>
                <th>Canal</th>
                <th>Recebida</th>
                <th>Situação</th>
                <th className="text-right">Prazo</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((s) => {
                const encerrada = s.situacao === "respondida" || s.situacao === "indeferida";
                return (
                  <tr key={s.id}>
                    <td>
                      <Link href={`${base}/${s.id}`} className="font-mono text-[12.5px] text-marca hover:underline">
                        {s.protocolo}
                      </Link>
                    </td>
                    <td>
                      <Link href={`${base}/${s.id}`} className="hover:underline">{s.titular_nome}</Link>
                      <div className="text-[12px] text-tinta-3">{s.titular_email}</div>
                    </td>
                    <td className="max-w-[260px] text-tinta-2">{s.tipo}</td>
                    <td className="text-tinta-2">{s.canal}</td>
                    <td className="whitespace-nowrap text-tinta-2">{formatarData(s.recebida_em)}</td>
                    <td><Etiqueta tom={TOM_SOLICITACAO[s.situacao]}>{ROTULOS.situacaoSolicitacao[s.situacao]}</Etiqueta></td>
                    <td className="whitespace-nowrap text-right"><Prazo data={s.prazo_em} encerrado={encerrada} /></td>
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
