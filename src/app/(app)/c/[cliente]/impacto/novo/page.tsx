import { criarRelatorioImpacto } from "@/app/(app)/acoes-impacto";
import { Formulario } from "@/componentes/formulario";
import { Marcadores } from "@/componentes/inventario";
import { Cabecalho, Campo } from "@/componentes/ui";
import { listarProcessos } from "@/lib/dados";
import { INDICACOES, triar } from "@/lib/impacto";
import { carregarCliente } from "../../carregar";

export const metadata = { title: "Novo relatório de impacto" };

export default async function NovoRelatorioImpacto({ params, searchParams }: PageProps<"/c/[cliente]/impacto/novo">) {
  const cliente = await carregarCliente(params);
  const { processo } = await searchParams;
  const processos = await listarProcessos(cliente.id);
  const base = `/c/${cliente.id}/impacto`;
  const marcados = typeof processo === "string" && processos.some((p) => p.id === processo) ? [processo] : [];

  return (
    <>
      <Cabecalho
        titulo="Novo relatório de impacto"
        descricao="Escolha as operações de tratamento. O rascunho é montado com o registro das operações, os sistemas, os terceiros e as medidas de segurança já avaliadas."
        voltar={{ href: base, rotulo: "Relatório de impacto" }}
      />
      <div className="max-w-3xl">
        <Formulario acao={criarRelatorioImpacto} rotulo="Montar rascunho" cancelar={base}>
          <input type="hidden" name="cliente_id" value={cliente.id} />
          <div>
            <span className="legenda">Operações de tratamento</span>
            {processos.length ? (
              <Marcadores
                nome="processo_ids"
                opcoes={processos.map((p) => {
                  const t = triar(p);
                  return { valor: p.id, rotulo: t.indicacao === "nao_indicado" ? p.nome : `${p.nome} · ${INDICACOES[t.indicacao].rotulo.toLowerCase()}` };
                })}
                marcados={marcados}
                outros={false}
              />
            ) : (
              <p className="ajuda">Registre as operações de tratamento antes.</p>
            )}
            <p className="ajuda mt-1.5">Um relatório pode cobrir várias operações parecidas, com os mesmos dados e riscos.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <Campo rotulo="Título" ajuda="Em branco, usa o nome das operações.">
              <input name="titulo" className="campo" />
            </Campo>
            <Campo rotulo="Código interno">
              <input name="codigo" className="campo" placeholder="RIPD-02" />
            </Campo>
          </div>
        </Formulario>
      </div>
    </>
  );
}
