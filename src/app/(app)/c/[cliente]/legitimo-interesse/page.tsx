import Link from "next/link";
import { Plus } from "lucide-react";
import { Cabecalho, Etiqueta, Prazo, Secao, Vazio } from "@/componentes/ui";
import { listarProcessos } from "@/lib/dados";
import { avaliacoesLegitimo } from "@/lib/dados/inventario";
import { CONCLUSOES, analisar } from "@/lib/legitimo-interesse";
import { formatarData } from "@/lib/lgpd";
import { carregarCliente } from "../carregar";

export const metadata = { title: "Legítimo interesse" };

export default async function LegitimoInteresse({ params }: PageProps<"/c/[cliente]/legitimo-interesse">) {
  const cliente = await carregarCliente(params);
  const [avaliacoes, processos] = await Promise.all([avaliacoesLegitimo.listar(cliente.id), listarProcessos(cliente.id)]);
  const base = `/c/${cliente.id}/legitimo-interesse`;
  const nomes = new Map(processos.map((p) => [p.id, p]));
  const comLegitimo = processos.filter((p) => p.base_legal === "legitimo_interesse");
  const semTeste = comLegitimo.filter((p) => !avaliacoes.some((a) => a.processo_id === p.id && a.versao > 0)).length;

  return (
    <>
      <Cabecalho
        titulo="Legítimo interesse"
        descricao={`Avaliação das operações baseadas no legítimo interesse do controlador ou de terceiro (arts. 7º, IX, e 10): finalidade, necessidade e balanceamento com os direitos do titular.${semTeste ? ` ${semTeste} ${semTeste === 1 ? "operação usa" : "operações usam"} legítimo interesse sem avaliação aprovada.` : ""}`}
        acoes={
          <Link href={`${base}/novo`} className="botao">
            <Plus size={15} /> Nova avaliação
          </Link>
        }
      />

      <Secao titulo="Operações com legítimo interesse no registro">
        <div className="painel overflow-x-auto">
          {comLegitimo.length === 0 ? (
            <Vazio>Nenhuma operação de tratamento usa o legítimo interesse como hipótese legal.</Vazio>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th>Operação de tratamento</th>
                  <th>Dados pessoais</th>
                  <th>Avaliação</th>
                  <th>Resultado</th>
                </tr>
              </thead>
              <tbody>
                {comLegitimo.map((p) => {
                  const a = avaliacoes.find((x) => x.processo_id === p.id);
                  return (
                    <tr key={p.id}>
                      <td>
                        <Link href={`/c/${cliente.id}/inventario/${p.id}`} className="hover:underline">{p.nome}</Link>
                        <div className="text-[12px] text-tinta-3">{p.area}</div>
                      </td>
                      <td className="max-w-[320px] text-tinta-2">{p.dados_pessoais.join(", ")}</td>
                      <td className="whitespace-nowrap">
                        {a ? (
                          <Link href={`${base}/${a.id}`} className="link">
                            {a.versao ? `Versão ${a.versao}` : "Rascunho"}
                            {a.situacao !== "aprovado" && a.versao ? " · nova versão em elaboração" : ""}
                          </Link>
                        ) : (
                          <Link href={`${base}/novo?processo=${p.id}`} className="botao-secundario">Avaliar</Link>
                        )}
                      </td>
                      <td>{a?.conclusao && a.versao ? <Etiqueta tom={CONCLUSOES[a.conclusao].tom}>{CONCLUSOES[a.conclusao].rotulo}</Etiqueta> : <span className="text-tinta-3">—</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Secao>

      <Secao titulo="Avaliações">
        <div className="painel overflow-x-auto">
          {avaliacoes.length === 0 ? (
            <Vazio>Nenhuma avaliação de legítimo interesse.</Vazio>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th>Avaliação</th>
                  <th>Situação</th>
                  <th>Respostas</th>
                  <th>Conclusão</th>
                  <th>Próxima revisão</th>
                  <th>Atualizada</th>
                </tr>
              </thead>
              <tbody>
                {avaliacoes.map((a) => {
                  const an = analisar(a);
                  const p = nomes.get(a.processo_id);
                  return (
                    <tr key={a.id}>
                      <td>
                        <Link href={`${base}/${a.id}`} className="font-medium hover:underline">{a.titulo}</Link>
                        {(!p || p.nome !== a.titulo || p.base_legal !== "legitimo_interesse") && (
                          <div className="text-[12px] text-tinta-3">
                            {!p ? "Operação excluída" : [p.nome !== a.titulo ? p.nome : null, p.base_legal !== "legitimo_interesse" ? "hipótese legal já trocada no registro" : null].filter(Boolean).join(" · ")}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap">
                        <Etiqueta tom={a.situacao === "aprovado" ? "ok" : "neutro"}>{a.situacao === "aprovado" ? "Aprovada" : "Rascunho"}</Etiqueta>
                        {a.versao > 0 && <span className="ml-1.5 text-[12px] text-tinta-3">v{a.versao}</span>}
                      </td>
                      <td className="whitespace-nowrap text-tinta-2">{an.respondidas} de {an.total}</td>
                      <td>{a.conclusao ? <Etiqueta tom={CONCLUSOES[a.conclusao].tom}>{CONCLUSOES[a.conclusao].rotulo}</Etiqueta> : <span className="text-tinta-3">—</span>}</td>
                      <td>{a.proxima_revisao ? <Prazo data={a.proxima_revisao} /> : <span className="text-tinta-3">—</span>}</td>
                      <td className="whitespace-nowrap text-tinta-2">{formatarData(a.atualizado_em)}</td>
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
