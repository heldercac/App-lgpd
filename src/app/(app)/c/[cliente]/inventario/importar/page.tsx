import { AbasInventario } from "@/componentes/inventario";
import { Cabecalho } from "@/componentes/ui";
import { carregarCliente } from "../../carregar";
import { carregarInventario } from "../dados";
import { Importador } from "./importador";

export const metadata = { title: "Importar planilha" };

// Título da aba no sistema (termo da LGPD) → colunas reconhecidas na planilha, inclusive nomes usados em modelos de mercado
const ABAS_ESPERADAS = [
  ["Operações de tratamento", "Processo, Área, Finalidade, Base legal, artigo (“Fulcro”), Tipo de dado, Sistemas, Fornecedores, Impacto, Probabilidade…"],
  ["Uso compartilhado", "Processo, Quem recebe a informação, Método usado, Frequência, fora do Brasil… (em alguns modelos, aba “Transferências”)"],
  ["Sistemas", "Sistemas, Hospedagem, Responsáveis, Localização…"],
  ["Operadores", "Empresa, Razão social, CNPJ, Criticidade, Encarregado ou “DPO”, Qualificação… (em alguns modelos, aba “Fornecedores”)"],
];

export default async function Importar({ params }: PageProps<"/c/[cliente]/inventario/importar">) {
  const cliente = await carregarCliente(params);
  const inv = await carregarInventario(cliente.id);
  return (
    <>
      <Cabecalho titulo="Registro das operações de tratamento" descricao="Traga a planilha de inventário de dados que o cliente já preencheu no Excel. Os registros entram com os termos da LGPD." />
      <AbasInventario clienteId={cliente.id} contagens={inv.contagens} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Importador clienteId={cliente.id} />
        <aside className="text-[13px] text-tinta-2">
          <h2 className="mb-2 text-[13px] font-semibold text-tinta">Como a planilha é lida</h2>
          <p className="mb-3">
            As abas e colunas são reconhecidas pelo título, então a ordem não importa. O cabeçalho pode estar em qualquer uma das
            primeiras 30 linhas.
          </p>
          <ul className="mb-3 space-y-2">
            {ABAS_ESPERADAS.map(([aba, colunas]) => (
              <li key={aba}>
                <span className="font-medium text-tinta">{aba}</span>
                <div className="text-[12.5px] text-tinta-3">{colunas}</div>
              </li>
            ))}
          </ul>
          <p className="mb-3">
            A base legal é lida pelo artigo ou pelo texto. Quando o dado é pessoal sensível, a hipótese é convertida para a
            equivalente do art. 11. As operações de tratamento são convertidas para os termos do art. 5º, X (ex.: “Exclusão” vira
            “Eliminação”).
          </p>
          <p>Operações, sistemas e operadores que já existem no registro (mesmo nome) não são duplicados.</p>
        </aside>
      </div>
    </>
  );
}
