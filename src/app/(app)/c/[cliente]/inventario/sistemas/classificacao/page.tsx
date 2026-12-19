import { Download } from "lucide-react";
import { AbasInventario } from "@/componentes/inventario";
import { Cabecalho } from "@/componentes/ui";
import { resumirControles } from "@/lib/controles";
import { carregarCliente } from "../../../carregar";
import { carregarInventario } from "../../dados";
import { ImportadorClassificacao } from "./importador";

export const metadata = { title: "Classificar medidas de segurança" };

export default async function Classificacao({ params }: PageProps<"/c/[cliente]/inventario/sistemas/classificacao">) {
  const cliente = await carregarCliente(params);
  const inv = await carregarInventario(cliente.id);
  const base = `/c/${cliente.id}/inventario/sistemas`;
  const pendentes = inv.sistemas.reduce((n, s) => n + resumirControles(s.controles).aClassificar, 0);

  return (
    <>
      <Cabecalho
        titulo="Registro das operações de tratamento"
        descricao="Classifique as medidas de segurança (art. 46) numa planilha e traga o resultado de volta."
        voltar={{ href: base, rotulo: "Sistemas" }}
      />
      <AbasInventario clienteId={cliente.id} contagens={inv.contagens} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-5">
          <div className="painel flex flex-wrap items-center gap-3 p-5">
            <div className="min-w-0 flex-1 text-[13.5px]">
              <div className="font-medium">1. Baixe a planilha</div>
              <div className="text-tinta-2">
                {pendentes > 0 ? `${pendentes} controles com descrição aguardando classificação.` : "Nenhum controle aguardando classificação."}
              </div>
            </div>
            <a href={`${base}/classificacao/xlsx`} className={pendentes > 0 ? "botao" : "botao-secundario"}>
              <Download size={15} /> A classificar
            </a>
            <a href={`${base}/classificacao/xlsx?todos=1`} className="botao-secundario">
              <Download size={15} /> Todos os avaliados
            </a>
          </div>
          <ImportadorClassificacao clienteId={cliente.id} />
        </div>
        <aside className="text-[13px] text-tinta-2">
          <h2 className="mb-2 text-[13px] font-semibold text-tinta">Como funciona</h2>
          <p className="mb-3">
            Preencha a coluna <span className="font-medium text-tinta">Sua decisão</span> com Atende, Em parte, Não atende ou Não se
            aplica. Linhas em branco ou marcadas como “Verificar” ficam como estão.
          </p>
          <p className="mb-3">
            A planilha é lida pelas colunas Sistema, Controle e Sua decisão (ou Situação), em qualquer ordem. O sistema é encontrado
            pelo nome, como está cadastrado.
          </p>
          <p className="mb-3">
            Se a planilha tiver uma coluna <span className="font-medium text-tinta">Sugestão</span>, você pode usá-la quando a decisão
            estiver em branco.
          </p>
          <p>A descrição de cada controle é mantida; só a situação muda. Nada é gravado antes de você conferir.</p>
        </aside>
      </div>
    </>
  );
}
