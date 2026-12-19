import { notFound } from "next/navigation";
import { AvaliacaoControles } from "@/componentes/controles";
import { Cabecalho } from "@/componentes/ui";
import { sistemas } from "@/lib/dados/inventario";
import { salvarControles } from "@/app/(app)/acoes-inventario";
import { carregarCliente } from "../../../../carregar";

export const metadata = { title: "Medidas de segurança" };

export default async function MedidasSeguranca({ params }: PageProps<"/c/[cliente]/inventario/sistemas/[id]/controles">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const s = await sistemas.obter(id);
  if (!s || s.cliente_id !== cliente.id) notFound();
  return (
    <>
      <Cabecalho
        titulo={`Medidas de segurança · ${s.nome}`}
        descricao="Medidas técnicas e administrativas que protegem os dados pessoais neste sistema (art. 46). Referência técnica: controles do Anexo A da ISO/IEC 27001:2022."
        voltar={{ href: `/c/${cliente.id}/inventario/sistemas/${s.id}`, rotulo: s.nome }}
      />
      <div className="max-w-5xl">
        <AvaliacaoControles iniciais={s.controles ?? {}} acao={salvarControles} campos={{ id: s.id, cliente_id: cliente.id }} />
      </div>
    </>
  );
}
