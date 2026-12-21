import { exigirEquipe } from "@/app/(app)/acesso";
import { Formulario } from "@/componentes/formulario";
import { Cabecalho, Campo } from "@/componentes/ui";
import { salvarCliente } from "@/app/(app)/acoes";

export const metadata = { title: "Novo cliente" };

export default async function NovoCliente() {
  await exigirEquipe();
  return (
    <>
      <Cabecalho titulo="Novo cliente" voltar={{ href: "/clientes", rotulo: "Clientes" }} />
      <div className="max-w-2xl">
        <Formulario acao={salvarCliente} rotulo="Cadastrar cliente" cancelar="/clientes">
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Razão social" className="sm:col-span-2">
              <input name="razao_social" required className="campo" />
            </Campo>
            <Campo rotulo="Nome fantasia">
              <input name="nome_fantasia" className="campo" />
            </Campo>
            <Campo rotulo="CNPJ">
              <input name="cnpj" className="campo font-mono" placeholder="00.000.000/0000-00" />
            </Campo>
            <Campo rotulo="Setor">
              <input name="setor" className="campo" placeholder="Ex.: Metalurgia, Saúde, Varejo" />
            </Campo>
            <Campo rotulo="Endereço do portal do titular" ajuda="Gerado a partir do nome se ficar em branco.">
              <div className="flex items-center">
                <span className="rounded-l-campo border border-r-0 border-linha-forte bg-lateral px-2 py-1.5 text-[13px] text-tinta-3">/portal/</span>
                <input name="slug" className="campo rounded-l-none" />
              </div>
            </Campo>
          </div>
          <fieldset className="grid gap-4 border-t border-linha pt-5 sm:grid-cols-2">
            <legend className="mb-3 text-[14px] font-semibold">Encarregado pelo tratamento de dados pessoais</legend>
            <Campo rotulo="Nome">
              <input name="encarregado_nome" className="campo" />
            </Campo>
            <Campo rotulo="E-mail de contato" ajuda="Publicado no portal do titular (art. 41, § 1º).">
              <input name="encarregado_email" type="email" className="campo" />
            </Campo>
          </fieldset>
        </Formulario>
      </div>
    </>
  );
}
