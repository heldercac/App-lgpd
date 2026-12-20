import { notFound } from "next/navigation";
import { salvarRelatorioImpacto } from "@/app/(app)/acoes-impacto";
import { EditorRiscosImpacto } from "@/componentes/impacto";
import { Formulario } from "@/componentes/formulario";
import { Marcadores } from "@/componentes/inventario";
import { Cabecalho, Campo } from "@/componentes/ui";
import { listarProcessos } from "@/lib/dados";
import { relatoriosImpacto } from "@/lib/dados/inventario";
import { CRITERIOS_ALTO_RISCO, MOTIVOS_IMPACTO, triar } from "@/lib/impacto";
import { carregarCliente } from "../../../carregar";

export const metadata = { title: "Editar relatório de impacto" };

function Bloco({ numero, titulo, ajuda, children }: { numero: string; titulo: string; ajuda?: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-linha pt-5 first:border-t-0 first:pt-0">
      <h2 className="text-[14.5px] font-semibold">
        <span className="mr-2 font-mono text-[12.5px] text-tinta-3">{numero}</span>
        {titulo}
      </h2>
      {ajuda && <p className="ajuda mb-3 mt-0.5">{ajuda}</p>}
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Texto({ nome, valor, linhas = 5 }: { nome: string; valor: string | null; linhas?: number }) {
  return <textarea name={nome} defaultValue={valor ?? ""} rows={linhas} className="campo font-[inherit] leading-relaxed" />;
}

export default async function EditarRelatorioImpacto({ params }: PageProps<"/c/[cliente]/impacto/[id]/editar">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const [r, processos] = await Promise.all([relatoriosImpacto.obter(id), listarProcessos(cliente.id)]);
  if (!r || r.cliente_id !== cliente.id) notFound();
  const voltar = `/c/${cliente.id}/impacto/${r.id}`;
  const sugeridos = new Map(processos.filter((p) => r.processo_ids.includes(p.id)).flatMap((p) => triar(p).criterios.map((c) => [c.id, c.motivo] as const)));

  return (
    <>
      <Cabecalho
        titulo={r.titulo}
        descricao={
          r.situacao === "aprovado"
            ? `Editar abre a versão ${r.versao + 1} em rascunho. A versão ${r.versao} aprovada fica guardada no histórico.`
            : "Complete os trechos entre colchetes duplos. Textos aceitam **negrito**, parágrafos e listas com “-”."
        }
        voltar={{ href: voltar, rotulo: "Relatório" }}
      />
      <div className="max-w-4xl">
        <Formulario acao={salvarRelatorioImpacto} rotulo="Salvar" cancelar={voltar}>
          <input type="hidden" name="id" value={r.id} />
          <input type="hidden" name="cliente_id" value={cliente.id} />
          <div className="painel space-y-7 p-6">
            <Bloco numero="1" titulo="Identificação">
              <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
                <Campo rotulo="Título">
                  <input name="titulo" defaultValue={r.titulo} className="campo" />
                </Campo>
                <Campo rotulo="Código interno">
                  <input name="codigo" defaultValue={r.codigo ?? ""} className="campo" />
                </Campo>
              </div>
              <div>
                <span className="legenda">Operações de tratamento</span>
                <Marcadores nome="processo_ids" opcoes={processos.map((p) => ({ valor: p.id, rotulo: p.nome }))} marcados={r.processo_ids} outros={false} />
              </div>
            </Bloco>

            <Bloco numero="2" titulo="Por que este relatório foi elaborado">
              <div className="space-y-1.5">
                {MOTIVOS_IMPACTO.map((m) => (
                  <label key={m.id} className="flex items-start gap-2 text-[13.5px]">
                    <input type="checkbox" name="motivos" value={m.id} defaultChecked={r.motivos.includes(m.id)} className="mt-1" />
                    <span>
                      {m.rotulo} <span className="text-tinta-3">({m.base})</span>
                    </span>
                  </label>
                ))}
              </div>
              <fieldset className="rounded-md border border-linha bg-papel/60 p-4">
                <legend className="px-1 text-[13px] font-semibold">Critérios de alto risco (Res. CD/ANPD nº 2/2022, art. 4º)</legend>
                <p className="ajuda mb-3">Alto risco: ao menos um critério geral e um específico.</p>
                {(["geral", "especifico"] as const).map((g) => (
                  <div key={g} className="mb-3 last:mb-0">
                    <div className="rotulo mb-1.5">{g === "geral" ? "Critérios gerais" : "Critérios específicos"}</div>
                    <div className="space-y-2">
                      {CRITERIOS_ALTO_RISCO.filter((c) => c.grupo === g).map((c) => (
                        <label key={c.id} className="flex items-start gap-2 text-[13.5px]">
                          <input type="checkbox" name="criterios" value={c.id} defaultChecked={r.criterios.includes(c.id)} className="mt-1" />
                          <span>
                            {c.rotulo}
                            <span className="block text-[12.5px] text-tinta-3">{c.ajuda}</span>
                            {sugeridos.has(c.id) && <span className="block text-[12.5px] text-marca">Sugerido pelo registro: {sugeridos.get(c.id)!.toLowerCase()}</span>}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </fieldset>
            </Bloco>

            <Bloco numero="3" titulo="Descrição do tratamento" ajuda="O art. 38 pede ao menos os tipos de dados coletados e a metodologia de coleta.">
              <Campo rotulo="Natureza: como os dados são coletados, usados, guardados, compartilhados e eliminados">
                <Texto nome="natureza" valor={r.natureza} linhas={8} />
              </Campo>
              <Campo rotulo="Escopo: titulares, dados, volume, prazo e abrangência">
                <Texto nome="escopo" valor={r.escopo} linhas={7} />
              </Campo>
              <Campo rotulo="Contexto: relação com o titular, expectativas, vulnerabilidade">
                <Texto nome="contexto" valor={r.contexto} />
              </Campo>
              <Campo rotulo="Finalidade">
                <Texto nome="finalidade" valor={r.finalidade} linhas={3} />
              </Campo>
            </Bloco>

            <Bloco numero="4" titulo="Necessidade e proporcionalidade" ajuda="Hipótese legal, minimização, qualidade dos dados, transparência e direitos dos titulares (art. 6º).">
              <Texto nome="necessidade" valor={r.necessidade} linhas={8} />
            </Bloco>

            <Bloco numero="5" titulo="Partes consultadas">
              <Texto nome="partes_consultadas" valor={r.partes_consultadas} linhas={2} />
            </Bloco>

            <Bloco numero="6" titulo="Medidas de segurança adotadas" ajuda="Metodologia de garantia da segurança (art. 38, parágrafo único, e art. 46). O rascunho traz as medidas avaliadas nos sistemas.">
              <Texto nome="seguranca" valor={r.seguranca} linhas={7} />
            </Bloco>

            <Bloco numero="7" titulo="Riscos e medidas de tratamento" ajuda="Riscos aos direitos e liberdades dos titulares, com o risco antes e depois das medidas.">
              <EditorRiscosImpacto inicial={r.riscos} />
            </Bloco>

            <Bloco numero="8" titulo="Conclusão do controlador" ajuda="Análise sobre as medidas, salvaguardas e mecanismos de mitigação, e se o risco residual é aceitável.">
              <Texto nome="conclusao" valor={r.conclusao} />
            </Bloco>

            <Bloco numero="9" titulo="Parecer do encarregado">
              <Texto nome="parecer_encarregado" valor={r.parecer_encarregado} linhas={4} />
            </Bloco>
          </div>
        </Formulario>
      </div>
    </>
  );
}
