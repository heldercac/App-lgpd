import Link from "next/link";
import { registrarRevisao } from "@/app/(app)/acoes-revisao-riscos";
import { Formulario } from "@/componentes/formulario";
import { Cabecalho, Campo, Indicador } from "@/componentes/ui";
import { listarIncidentes } from "@/lib/dados";
import { revisoesRiscos } from "@/lib/dados/inventario";
import { formatarData } from "@/lib/lgpd";
import { ROTULO_TIPO } from "@/lib/ocorrencias";
import { diaDe } from "@/lib/relatorio-mensal";
import { DIAS_PARA_PROPOSTAS, MESES_ENTRE_REVISOES, comparar, retratar, somarMeses, ultimaRevisao } from "@/lib/revisao-riscos";
import { carregarCliente } from "../../../carregar";
import { carregarRiscos } from "../../dados";
import { Comparacao } from "../comparacao";

export const metadata = { title: "Registrar revisão do mapa de riscos" };

export default async function NovaRevisao({ params }: PageProps<"/c/[cliente]/riscos/revisoes/nova">) {
  const cliente = await carregarCliente(params);
  const [itens, revisoes, incidentes] = await Promise.all([carregarRiscos(cliente.id), revisoesRiscos.listar(cliente.id), listarIncidentes(cliente.id)]);
  const atual = retratar(itens);
  const ultima = ultimaRevisao(revisoes);
  const hoje = diaDe(new Date());
  const desde = ultima ? incidentes.filter((o) => diaDe(o.detectado_em) > ultima.realizada_em) : [];
  const base = `/c/${cliente.id}/riscos`;
  const r = atual.resumo;

  return (
    <>
      <Cabecalho
        titulo="Registrar revisão do mapa de riscos"
        descricao={`Reunião periódica (a cada ${MESES_ENTRE_REVISOES} meses) para revisar os riscos com as áreas e a diretoria. As propostas de ação devem sair em até ${DIAS_PARA_PROPOSTAS} dias. O retrato do mapa abaixo fica gravado com a revisão.`}
        voltar={{ href: `${base}/revisoes`, rotulo: "Revisões do mapa de riscos" }}
      />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,620px)]">
        <div className="space-y-6">
          <div className="painel grid grid-cols-2 gap-y-4 px-5 py-4 md:grid-cols-4">
            <Indicador valor={r.total} rotulo="riscos analisados" />
            <Indicador valor={r.altos} rotulo="inerentes altos" tom={r.altos ? "perigo" : undefined} />
            <Indicador valor={r.semTratamento} rotulo="sem tratamento" tom={r.semTratamento ? "perigo" : undefined} />
            <Indicador valor={r.aguardando} rotulo="aguardando diretoria" tom={r.aguardando ? "alerta" : undefined} />
          </div>

          <section className="painel p-5">
            <h2 className="mb-1 text-[14px] font-semibold">O que mudou desde a última revisão</h2>
            {ultima ? (
              <>
                <p className="ajuda mb-3">Revisão de {formatarData(`${ultima.realizada_em}T12:00:00`)} comparada com o mapa de hoje.</p>
                <Comparacao c={comparar(ultima.riscos, atual.riscos)} rotuloDepois="mais no mapa" />
              </>
            ) : (
              <p className="text-[13px] text-tinta-2">Primeira revisão registrada: o retrato de hoje servirá de base para as próximas.</p>
            )}
            <p className="mt-3 text-[13px]">
              <Link href={base} className="link">Abrir o mapa de riscos</Link> para ajustar tratamentos antes de registrar.
            </p>
          </section>

          {ultima && (
            <section className="painel p-5">
              <h2 className="mb-2 text-[14px] font-semibold">Ocorrências desde a última revisão</h2>
              {desde.length === 0 ? (
                <p className="text-[13px] text-tinta-2">Nenhum incidente ou não conformidade registrado no período.</p>
              ) : (
                <ul className="space-y-1 text-[13px]">
                  {desde.map((o) => (
                    <li key={o.id}>
                      <Link href={`/c/${cliente.id}/incidentes/${o.id}`} className="hover:underline">
                        {formatarData(o.detectado_em)} · {o.tipo ? ROTULO_TIPO[o.tipo] : "Relato"}: {o.titulo}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <p className="ajuda mt-2">Considere se algum deles revela risco novo ou mudança de probabilidade.</p>
            </section>
          )}
        </div>

        <div className="painel self-start p-5">
          <Formulario acao={registrarRevisao} rotulo="Registrar revisão" cancelar={`${base}/revisoes`}>
            <input type="hidden" name="cliente_id" value={cliente.id} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo rotulo="Data da revisão">
                <input type="date" name="realizada_em" defaultValue={hoje} max={hoje} className="campo" required />
              </Campo>
              <Campo rotulo="Próxima revisão" ajuda={`Padrão: ${MESES_ENTRE_REVISOES} meses depois.`}>
                <input type="date" name="proxima_em" defaultValue={somarMeses(hoje, MESES_ENTRE_REVISOES)} className="campo" />
              </Campo>
            </div>
            <Campo rotulo="Participantes">
              <input name="participantes" className="campo" placeholder="Encarregado, diretoria, áreas" />
            </Campo>
            <Campo rotulo="Mudanças no período" ajuda="Novos processos, sistemas, operadores, mudanças de lei ou de negócio, incidentes.">
              <textarea name="contexto" rows={3} className="campo" />
            </Campo>
            <Campo rotulo="Conclusões">
              <textarea name="conclusoes" rows={4} className="campo" required />
            </Campo>
            <Campo rotulo="Propostas de ação" ajuda={`Uma por linha. Prazo de ${DIAS_PARA_PROPOSTAS} dias a partir da revisão.`}>
              <textarea name="propostas" rows={4} className="campo" />
            </Campo>
            <label className="flex items-center gap-2 text-[13.5px]">
              <input type="checkbox" name="enviar_plano" defaultChecked className="accent-marca" />
              Enviar as propostas ao plano de ação
            </label>
            <Campo rotulo="Apresentada à diretoria em" ajuda="Pode ser preenchido depois.">
              <input type="date" name="apresentada_diretoria_em" className="campo" />
            </Campo>
          </Formulario>
        </div>
      </div>
    </>
  );
}
