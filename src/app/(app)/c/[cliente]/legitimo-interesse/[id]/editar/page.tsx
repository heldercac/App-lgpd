import { notFound } from "next/navigation";
import { salvarAvaliacaoLegitimo } from "@/app/(app)/acoes-legitimo";
import { Formulario } from "@/componentes/formulario";
import { Cabecalho, Campo } from "@/componentes/ui";
import { obterProcesso } from "@/lib/dados";
import { avaliacoesLegitimo } from "@/lib/dados/inventario";
import { CONCLUSOES, FASES, PERGUNTAS, ROTULO_RESPOSTA, analisar } from "@/lib/legitimo-interesse";
import type { ConclusaoLegitimo, RespostaLegitimo } from "@/lib/tipos";
import { carregarCliente } from "../../../carregar";

export const metadata = { title: "Editar avaliação de legítimo interesse" };

const opcao =
  "cursor-pointer rounded-campo border border-linha-forte bg-superficie px-2.5 py-1 text-[13px] text-tinta-2 has-[:checked]:border-marca has-[:checked]:bg-marca-clara has-[:checked]:text-marca";

export default async function EditarAvaliacaoLegitimo({ params }: PageProps<"/c/[cliente]/legitimo-interesse/[id]/editar">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const a = await avaliacoesLegitimo.obter(id);
  if (!a || a.cliente_id !== cliente.id) notFound();
  const processo = await obterProcesso(a.processo_id);
  const voltar = `/c/${cliente.id}/legitimo-interesse/${a.id}`;
  const an = analisar(a);

  return (
    <>
      <Cabecalho
        titulo={a.titulo}
        descricao={
          a.situacao === "aprovado"
            ? `Salvar abre a versão ${a.versao + 1} em rascunho. A versão ${a.versao} aprovada fica no histórico.`
            : `Operação: ${processo?.nome ?? "excluída"}. Respostas que o registro permite deduzir já vêm marcadas; confira todas.`
        }
        voltar={{ href: voltar, rotulo: "Avaliação" }}
      />
      <div className="max-w-4xl">
        <Formulario acao={salvarAvaliacaoLegitimo} rotulo="Salvar" cancelar={voltar}>
          <input type="hidden" name="id" value={a.id} />
          <input type="hidden" name="cliente_id" value={cliente.id} />
          <div className="painel space-y-7 p-6">
            <section className="space-y-4">
              <h2 className="text-[14.5px] font-semibold">Interesse avaliado</h2>
              <Campo rotulo="Título">
                <input name="titulo" defaultValue={a.titulo} className="campo" />
              </Campo>
              <div>
                <span className="legenda">De quem é o interesse</span>
                <div className="flex flex-wrap gap-1.5">
                  <label className={opcao}>
                    <input type="radio" name="interessado" value="controlador" defaultChecked={a.interessado === "controlador"} className="sr-only" />
                    Do próprio controlador
                  </label>
                  <label className={opcao}>
                    <input type="radio" name="interessado" value="terceiro" defaultChecked={a.interessado === "terceiro"} className="sr-only" />
                    De terceiro
                  </label>
                </div>
              </div>
              <Campo rotulo="Qual é o interesse e o benefício esperado">
                <textarea name="interesse" defaultValue={a.interesse ?? ""} rows={3} className="campo" />
              </Campo>
            </section>

            {FASES.map((f, i) => (
              <section key={f.id} className="border-t border-linha pt-5">
                <h2 className="text-[14.5px] font-semibold">
                  <span className="mr-2 font-mono text-[12.5px] text-tinta-3">{i + 1}</span>
                  {f.titulo}
                </h2>
                <p className="ajuda mb-4 mt-0.5">{f.ajuda}</p>
                <div className="space-y-5">
                  {PERGUNTAS.filter((q) => q.fase === f.id).map((q) => {
                    const r = a.respostas[q.id];
                    return (
                      <div key={q.id} data-pergunta={q.id}>
                        <p className="text-[13.5px] font-medium">
                          {q.texto} <span className="font-normal text-tinta-3">({q.base})</span>
                        </p>
                        {q.ajuda && <p className="ajuda">{q.ajuda}</p>}
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {(["sim", "parcial", "nao"] as RespostaLegitimo[]).map((v) => (
                            <label key={v} className={opcao}>
                              <input type="radio" name={`resp_${q.id}`} value={v} defaultChecked={r?.resposta === v} className="sr-only" />
                              {ROTULO_RESPOSTA[v]}
                            </label>
                          ))}
                          <span className="ml-1 text-[12px] text-tinta-3">
                            favorável: {ROTULO_RESPOSTA[q.esperada].toLowerCase()}
                            {q.impeditiva ? " · resposta contrária impede" : ""}
                          </span>
                        </div>
                        <input name={`just_${q.id}`} defaultValue={r?.justificativa ?? ""} className="campo mt-2" placeholder="Justificativa" />
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}

            <section className="space-y-4 border-t border-linha pt-5">
              <h2 className="text-[14.5px] font-semibold">Salvaguardas e conclusão</h2>
              <Campo rotulo="Salvaguardas" ajuda="Uma por linha. Ex.: aviso de privacidade na entrada, opção de oposição, prazo menor de conservação. Podem ser enviadas ao plano de ação.">
                <textarea name="salvaguardas" defaultValue={a.salvaguardas ?? ""} rows={4} className="campo" />
              </Campo>
              <div>
                <span className="legenda">Conclusão</span>
                {an.sugestao && <p className="ajuda mb-1.5">Pelas respostas salvas: {CONCLUSOES[an.sugestao].rotulo.toLowerCase()}.</p>}
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(CONCLUSOES) as ConclusaoLegitimo[]).map((c) => (
                    <label key={c} className={opcao}>
                      <input type="radio" name="conclusao" value={c} defaultChecked={a.conclusao === c} className="sr-only" />
                      {CONCLUSOES[c].rotulo}
                    </label>
                  ))}
                </div>
              </div>
              <Campo rotulo="Parecer do encarregado">
                <textarea name="parecer" defaultValue={a.parecer ?? ""} rows={3} className="campo" />
              </Campo>
            </section>
          </div>
        </Formulario>
      </div>
    </>
  );
}
