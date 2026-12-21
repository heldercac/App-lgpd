import { listarProcessos } from "@/lib/dados";
import { Cabecalho } from "@/componentes/ui";
import { TIPOS_ACAO } from "@/lib/acoes-educativas";
import type { TipoAcaoEducativa } from "@/lib/tipos";
import { carregarCliente } from "../../carregar";
import { EditorAcaoEducativa } from "../editor";

export const metadata = { title: "Nova ação educativa" };

export default async function NovaAcaoEducativa({ params, searchParams }: PageProps<"/c/[cliente]/acoes-educativas/novo">) {
  const cliente = await carregarCliente(params);
  const sp = (await searchParams) as { tipo?: string; area?: string };
  const processos = await listarProcessos(cliente.id);
  const areas = [...new Set(processos.map((p) => p.area).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const tipo = sp.tipo && sp.tipo in TIPOS_ACAO ? (sp.tipo as TipoAcaoEducativa) : undefined;
  const voltar = `/c/${cliente.id}/acoes-educativas`;
  return (
    <>
      <Cabecalho titulo="Nova ação educativa" descricao="Treinamento, palestra ou comunicado sobre proteção de dados pessoais." voltar={{ href: voltar, rotulo: "Ações educativas" }} />
      <div className="max-w-4xl">
        <EditorAcaoEducativa
          clienteId={cliente.id}
          acao={null}
          areasDoRegistro={areas}
          padrao={{ tipo, areas: sp.area ? [sp.area] : [], temas: sp.area ? ["area", "direitos", "incidentes"] : tipo === "integracao" ? ["fundamentos", "seguranca", "confidencialidade"] : [] }}
          cancelar={voltar}
        />
      </div>
    </>
  );
}
