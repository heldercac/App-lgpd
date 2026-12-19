import { AbasInventario } from "@/componentes/inventario";
import { Cabecalho } from "@/componentes/ui";
import { carregarCliente } from "../../carregar";
import { carregarInventario } from "../dados";
import { Importador } from "./importador";

export const metadata = { title: "Importar planilha" };

const ABAS_ESPERADAS = [
  ["Mapa de Dados", "Processo, Área, Base Legal, Fulcro, Tipo de Dado, Sistemas, Fornecedores, Impacto, Probabilidade…"],
  ["Transferências", "Processo, Quem recebe a informação, Método usado, Frequência, fora do Brasil…"],
  ["Sistemas", "Sistemas, Hospedagem, Responsáveis, Localização…"],
  ["Fornecedores", "Empresa, Razão Social, CNPJ, Criticidade, DPO, Qualificação…"],
];

export default async function Importar({ params }: PageProps<"/c/[cliente]/inventario/importar">) {
  const cliente = await carregarCliente(params);
  const inv = await carregarInventario(cliente.id);
  return (
    <>
      <Cabecalho titulo="Inventário de dados pessoais" descricao="Traga o Mapa de Dados Pessoais (MDP) que o cliente já preencheu no Excel." />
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
            A base legal é lida pelo artigo (coluna “Fulcro”) ou pelo texto. Quando o tipo de dado é “Sensível”, a hipótese é
            convertida para a equivalente do art. 11.
          </p>
          <p>Processos, sistemas e fornecedores que já existem no inventário (mesmo nome) não são duplicados.</p>
        </aside>
      </div>
    </>
  );
}
