import { criarAvaliacaoLegitimo } from "@/app/(app)/acoes-legitimo";
import { Formulario } from "@/componentes/formulario";
import { Cabecalho, Campo } from "@/componentes/ui";
import { listarProcessos } from "@/lib/dados";
import { rotuloBaseLegal } from "@/lib/lgpd";
import { carregarCliente } from "../../carregar";

export const metadata = { title: "Nova avaliação de legítimo interesse" };

export default async function NovaAvaliacaoLegitimo({ params, searchParams }: PageProps<"/c/[cliente]/legitimo-interesse/novo">) {
  const cliente = await carregarCliente(params);
  const { processo } = await searchParams;
  const processos = (await listarProcessos(cliente.id)).sort((a, b) => Number(b.base_legal === "legitimo_interesse") - Number(a.base_legal === "legitimo_interesse"));
  const base = `/c/${cliente.id}/legitimo-interesse`;
  return (
    <>
      <Cabecalho
        titulo="Nova avaliação de legítimo interesse"
        descricao="As respostas que o registro permite deduzir já vêm marcadas: dado sensível, titulares vulneráveis, relação de emprego e monitoramento."
        voltar={{ href: base, rotulo: "Legítimo interesse" }}
      />
      <div className="max-w-2xl">
        <Formulario acao={criarAvaliacaoLegitimo} rotulo="Começar avaliação" cancelar={base}>
          <input type="hidden" name="cliente_id" value={cliente.id} />
          <Campo rotulo="Operação de tratamento" ajuda="Também é possível avaliar uma operação com outra hipótese legal, para decidir se o legítimo interesse serviria.">
            <select name="processo_id" defaultValue={typeof processo === "string" ? processo : ""} className="campo">
              <option value="">Escolha…</option>
              {processos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} · {rotuloBaseLegal(p.base_legal).toLowerCase()}
                </option>
              ))}
            </select>
          </Campo>
        </Formulario>
      </div>
    </>
  );
}
