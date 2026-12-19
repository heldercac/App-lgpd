import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { resumirControles } from "@/lib/controles";
import { BotaoExcluir } from "@/componentes/inventario";
import { Cabecalho } from "@/componentes/ui";
import { sistemas } from "@/lib/dados/inventario";
import { excluirSistema } from "@/app/(app)/acoes-inventario";
import { carregarCliente } from "../../../carregar";
import { FormSistema } from "../../formularios";

export const metadata = { title: "Sistema" };

export default async function Sistema({ params }: PageProps<"/c/[cliente]/inventario/sistemas/[id]">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const s = id === "novo" ? undefined : await sistemas.obter(id);
  if (id !== "novo" && (!s || s.cliente_id !== cliente.id)) notFound();
  return (
    <>
      <Cabecalho
        titulo={s?.nome ?? "Novo sistema"}
        descricao={cliente.nome}
        voltar={{ href: `/c/${cliente.id}/inventario/sistemas`, rotulo: "Sistemas" }}
        acoes={
          s && (
            <>
              <Link href={`/c/${cliente.id}/inventario/sistemas/${s.id}/controles`} className="botao">
                <ShieldCheck size={14} /> Medidas de segurança
                {resumirControles(s.controles).indice !== null && ` · ${resumirControles(s.controles).indice}%`}
              </Link>
              <BotaoExcluir acao={excluirSistema} id={s.id} clienteId={cliente.id} oque="este sistema" />
            </>
          )
        }
      />
      <div className="max-w-3xl">
        <FormSistema clienteId={cliente.id} sistema={s ?? undefined} />
      </div>
    </>
  );
}
