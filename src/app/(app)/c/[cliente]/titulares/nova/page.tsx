import { Formulario } from "@/componentes/formulario";
import { Cabecalho, Campo } from "@/componentes/ui";
import { TIPOS_SOLICITACAO } from "@/lib/lgpd";
import { registrarSolicitacao } from "@/app/(app)/acoes";
import { carregarCliente } from "../../carregar";

export const metadata = { title: "Registrar requerimento" };

export default async function NovaSolicitacao({ params }: PageProps<"/c/[cliente]/titulares/nova">) {
  const cliente = await carregarCliente(params);
  return (
    <>
      <Cabecalho
        titulo="Registrar requerimento"
        descricao="Para pedidos que chegaram por e-mail, telefone ou presencialmente. Os do portal entram sozinhos."
        voltar={{ href: `/c/${cliente.id}/titulares`, rotulo: "Requerimentos" }}
      />
      <div className="max-w-2xl">
        <Formulario acao={registrarSolicitacao} rotulo="Registrar e gerar protocolo" cancelar={`/c/${cliente.id}/titulares`}>
          <input type="hidden" name="cliente_id" value={cliente.id} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Nome do titular">
              <input name="titular_nome" required className="campo" />
            </Campo>
            <Campo rotulo="E-mail para resposta">
              <input name="titular_email" type="email" required className="campo" />
            </Campo>
            <Campo rotulo="Tipo de pedido">
              <select name="tipo" className="campo">
                {TIPOS_SOLICITACAO.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Campo>
            <Campo rotulo="Recebida por">
              <select name="canal" className="campo">
                <option>e-mail</option>
                <option>telefone</option>
                <option>presencial</option>
                <option>carta</option>
              </select>
            </Campo>
          </div>
          <Campo rotulo="Detalhes do pedido">
            <textarea name="descricao" rows={4} className="campo" />
          </Campo>
        </Formulario>
      </div>
    </>
  );
}
