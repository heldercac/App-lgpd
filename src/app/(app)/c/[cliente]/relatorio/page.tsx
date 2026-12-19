import { Download } from "lucide-react";
import { salvarRelatorio } from "@/app/(app)/acoes-relatorio";
import { Imprimir } from "@/componentes/botoes-cliente";
import { TextoDocumento } from "@/componentes/documento";
import { FormularioFase } from "@/componentes/ocorrencias";
import { Cabecalho, Campo, Etiqueta, Indicador } from "@/componentes/ui";
import { formatarData } from "@/lib/lgpd";
import { alertas, diaDe, mesValido, mesesRecentes, rotuloMes, textoRelatorio } from "@/lib/relatorio-mensal";
import { carregarCliente } from "../carregar";
import { carregarRelatorio } from "./dados";

export const metadata = { title: "Relatório do encarregado" };

export default async function RelatorioMensal({ params, searchParams }: PageProps<"/c/[cliente]/relatorio">) {
  const cliente = await carregarCliente(params);
  const sp = await searchParams;
  const meses = mesesRecentes(new Date(), 13);
  // Até o dia 10, o padrão é o mês anterior (fechamento); depois, o mês corrente.
  const padrao = Number(diaDe(new Date()).slice(8, 10)) <= 10 ? meses[1] : meses[0];
  const mes = mesValido(sp.mes) ? sp.mes : padrao;
  const { relatorio: r, registro } = await carregarRelatorio(cliente.id, mes);
  const texto = textoRelatorio(r, cliente, registro);
  const nAlertas = alertas(r).length;
  const base = `/c/${cliente.id}/relatorio`;

  return (
    <>
      <div className="print:hidden">
        <Cabecalho
          titulo="Relatório do encarregado"
          descricao="Prestação de contas mensal à alta administração: o que aconteceu no programa de privacidade, o que está pendente e o que vem a seguir."
          acoes={
            <>
              <form className="flex items-center gap-1.5" action={base}>
                <select name="mes" defaultValue={mes} className="campo h-9 w-auto py-0">
                  {(meses.includes(mes) ? meses : [mes, ...meses]).map((m) => (
                    <option key={m} value={m}>{rotuloMes(m)}</option>
                  ))}
                </select>
                <button className="botao-secundario">Ver</button>
              </form>
              <a href={`${base}/docx?mes=${mes}`} className="botao-secundario">
                <Download size={15} /> Word
              </a>
              <Imprimir />
            </>
          }
        />

        <div className="painel mb-6 grid grid-cols-2 gap-y-4 px-5 py-4 md:grid-cols-5">
          <Indicador valor={r.maturidade ? `${r.maturidade.nota}%` : "—"} rotulo="maturidade (último diagnóstico)" />
          <Indicador valor={r.plano.pct === null ? "—" : `${r.plano.pct}%`} rotulo={`plano concluído · ${r.plano.concluidas.length} no mês`} />
          <Indicador valor={r.titulares.recebidos.length} rotulo="requerimentos recebidos no mês" />
          <Indicador valor={r.ocorrencias.registradas.length} rotulo="ocorrências no mês" />
          <Indicador valor={nAlertas} rotulo="pontos de atenção" tom={nAlertas ? "alerta" : undefined} />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <article className="painel px-10 py-10 print:border-0 print:p-0 print:shadow-none">
          <TextoDocumento conteudo={texto} />
        </article>

        <aside className="space-y-4 print:hidden">
          <div className="painel p-4 text-[13.5px]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">{rotuloMes(mes)}</h2>
              {registro?.emitido_em ? <Etiqueta tom="ok">Emitido</Etiqueta> : r.parcial ? <Etiqueta tom="info">Mês em andamento</Etiqueta> : <Etiqueta tom="alerta">Não emitido</Etiqueta>}
            </div>
            {registro?.emitido_em && (
              <p className="ajuda mb-3">
                Emitido em {formatarData(registro.emitido_em)}
                {registro.emitido_por && ` por ${registro.emitido_por}`}. Os números são recalculados a cada abertura; baixe o Word para guardar a versão
                apresentada.
              </p>
            )}
            {sp.salvo && <p className="mb-3 text-[12.5px] text-ok">Comentários salvos.</p>}
            <FormularioFase acao={salvarRelatorio} podeConcluir concluida={false} rotulos={{ concluir: registro?.emitido_em ? "Salvar e emitir de novo" : "Salvar e marcar como emitido", salvar: "Salvar" }} campo="emitir">
              <input type="hidden" name="cliente_id" value={cliente.id} />
              <input type="hidden" name="mes" value={mes} />
              <Campo rotulo="Análise do encarregado" ajuda="Entra logo após os pontos de atenção. Linhas começando com “-” viram itens.">
                <textarea name="comentarios" rows={7} defaultValue={registro?.comentarios ?? ""} className="campo" />
              </Campo>
              <Campo rotulo="Próximos passos" ajuda="Prioridades para o próximo mês, uma por linha com “-”.">
                <textarea name="proximos_passos" rows={5} defaultValue={registro?.proximos_passos ?? ""} className="campo" />
              </Campo>
            </FormularioFase>
          </div>
          <p className="ajuda px-1">
            Itens do mês (recebidos, registrados, concluídos, aprovados) contam pela data do evento. Pendências e atrasos mostram a situação no dia da
            emissão.
          </p>
        </aside>
      </div>
    </>
  );
}
