import { notFound } from "next/navigation";
import { criarDocumento } from "@/app/(app)/acoes-documentos";
import { Formulario } from "@/componentes/formulario";
import { Cabecalho, Campo } from "@/componentes/ui";
import { listarProcessos } from "@/lib/dados";
import { documentos } from "@/lib/dados/inventario";
import { modeloDocumento } from "@/lib/documentos/modelos";
import { carregarCliente } from "../../carregar";
import { CamposParametros, parametrosConhecidos } from "../parametros";

export const metadata = { title: "Novo documento" };

export default async function NovoDocumento({ params, searchParams }: PageProps<"/c/[cliente]/documentos/novo">) {
  const cliente = await carregarCliente(params);
  const { modelo: id } = await searchParams;
  const modelo = modeloDocumento(String(id ?? ""));
  if (!modelo) notFound();
  const [docs, processos] = await Promise.all([documentos.listar(cliente.id), listarProcessos(cliente.id)]);
  const consentimento = processos.filter((p) => p.base_legal === "consentimento" || p.base_legal === "art11_consentimento").length;
  const faltam = [!cliente.cnpj && "CNPJ", !cliente.encarregado_nome && "nome do encarregado", !cliente.encarregado_email && "e-mail do encarregado"].filter(Boolean);

  return (
    <>
      <Cabecalho titulo={modelo.nome} descricao={modelo.descricao} voltar={{ href: `/c/${cliente.id}/documentos`, rotulo: "Documentos" }} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,640px)_1fr]">
        <div className="painel p-5">
          <Formulario acao={criarDocumento} rotulo="Gerar documento" cancelar={`/c/${cliente.id}/documentos`}>
            <input type="hidden" name="cliente_id" value={cliente.id} />
            <input type="hidden" name="modelo" value={modelo.id} />
            <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
              <Campo rotulo="Título">
                <input name="titulo" className="campo" defaultValue={modelo.nome} required />
              </Campo>
              <Campo rotulo="Código" ajuda="Opcional. Ex.: POL-01.">
                <input name="codigo" className="campo" />
              </Campo>
            </div>
            <CamposParametros parametros={modelo.parametros} valores={parametrosConhecidos(docs)} />
          </Formulario>
        </div>
        <aside className="space-y-3 text-[13px] text-tinta-2">
          <p>
            <span className="font-medium text-tinta">Referência:</span> LGPD, {modelo.referencia}. Revisão sugerida a cada{" "}
            {modelo.revisaoMeses} meses.
          </p>
          {modelo.usaRegistro && (
            <p>
              O texto é montado com o registro das operações deste cliente ({processos.length} operações de tratamento
              {modelo.id === "termo-consentimento" && `, das quais ${consentimento} com base no consentimento`}).
              {processos.length === 0 && " Como o registro está vazio, as seções dependentes ficam marcadas para preencher."}
            </p>
          )}
          {modelo.id === "termo-consentimento" && (
            <p className="rounded-campo border border-alerta/25 bg-alerta-fundo px-3 py-2 text-alerta">
              O consentimento só vale para o que depende dele. Dados exigidos pelo contrato de trabalho ou por lei (CTPS, PIS, exames
              ocupacionais etc.) já têm base legal própria e não devem entrar no termo.
            </p>
          )}
          <p>
            Dados do cadastro do cliente também entram no texto: razão social, CNPJ e encarregado.
            {faltam.length > 0 && <span className="text-alerta"> Faltam no cadastro: {faltam.join(", ")}; ficarão marcados para preencher.</span>}
          </p>
          <p>Nada é aprovado automaticamente: o documento nasce como rascunho para revisão.</p>
        </aside>
      </div>
    </>
  );
}
