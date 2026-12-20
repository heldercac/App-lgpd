import Link from "next/link";
import { Plus } from "lucide-react";
import { AbasInventario, Pontuacao } from "@/componentes/inventario";
import { Cabecalho, Etiqueta, Prazo, Vazio, tomRisco } from "@/componentes/ui";
import { listarAvaliacoes } from "@/lib/dados";
import { diasAte, formatarData } from "@/lib/lgpd";
import { situacaoOperador } from "@/lib/operadores";
import { PAPEIS_TERCEIRO, papelDe } from "@/lib/agentes";
import { carregarCliente } from "../../carregar";
import { carregarInventario } from "../dados";

export const metadata = { title: "Operadores e controladores" };

const tomCriticidade = (c: string | null) => tomRisco((c ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase());

export default async function Fornecedores({ params }: PageProps<"/c/[cliente]/inventario/fornecedores">) {
  const cliente = await carregarCliente(params);
  const [inv, avaliacoes] = await Promise.all([carregarInventario(cliente.id), listarAvaliacoes(cliente.id)]);
  const situacoes = new Map(inv.fornecedores.map((f) => [f.id, situacaoOperador(f, avaliacoes)]));
  const base = `/c/${cliente.id}/inventario/fornecedores`;
  const usoPor = (id: string) => inv.processos.filter((p) => p.fornecedor_ids?.includes(id)).length;
  const sit = (id: string) => situacoes.get(id)!;
  const vencidas = [...situacoes.values()].filter((s) => diasAte(s.proxima) <= 0).length;
  const semAditivo = [...situacoes.values()].filter((s) => s.aditivo !== "assinado").length;
  const controladores = inv.fornecedores.filter((f) => papelDe(f) !== "operador").length;

  return (
    <>
      <Cabecalho
        titulo="Registro das operações de tratamento"
        descricao={`Terceiros que recebem dados pessoais de ${cliente.nome}: operadores, que tratam em nome dele (art. 5º, VII), e outros controladores, com quem há uso compartilhado (art. 5º, XVI).${controladores ? ` ${controladores} ${controladores === 1 ? "é controlador" : "são controladores"}.` : ""}${vencidas ? ` ${vencidas} com verificação vencida ou nunca feita.` : ""}${semAditivo ? ` ${semAditivo} sem instrumento contratual assinado.` : ""}`}
        acoes={
          <Link href={`${base}/novo`} className="botao">
            <Plus size={15} /> Novo cadastro
          </Link>
        }
      />
      <AbasInventario clienteId={cliente.id} contagens={inv.contagens} />
      <div className="painel overflow-x-auto">
        {inv.fornecedores.length === 0 ? (
          <Vazio>Nenhum operador ou controlador cadastrado.</Vazio>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th>Empresa</th>
                <th>Papel</th>
                <th>Objeto</th>
                <th>Criticidade</th>
                <th>Última verificação</th>
                <th>Próxima</th>
                <th>Instrumento</th>
                <th className="text-right">Operações</th>
                <th>Risco</th>
              </tr>
            </thead>
            <tbody>
              {inv.fornecedores.map((f) => (
                <tr key={f.id}>
                  <td className="max-w-[240px]">
                    <Link href={`${base}/${f.id}`} className="font-medium hover:underline">
                      {f.nome}
                    </Link>
                    <div className="text-[12px] text-tinta-3">{[f.area, f.cnpj].filter(Boolean).join(" · ")}</div>
                  </td>
                  <td>
                    <Etiqueta tom={PAPEIS_TERCEIRO[papelDe(f)].tom}>{PAPEIS_TERCEIRO[papelDe(f)].rotulo}</Etiqueta>
                  </td>
                  <td className="max-w-[240px] text-tinta-2"><span className="line-clamp-2">{f.objeto ?? "—"}</span></td>
                  <td>{f.criticidade ? <Etiqueta tom={tomCriticidade(f.criticidade)}>{f.criticidade}</Etiqueta> : <span className="text-tinta-3">—</span>}</td>
                  <td className="whitespace-nowrap">
                    {sit(f.id).ultima ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Etiqueta tom={sit(f.id).ultima!.tom}>{sit(f.id).ultima!.resultado}</Etiqueta>
                        <span className="text-[12.5px] text-tinta-3">{formatarData(sit(f.id).ultima!.data)}</span>
                      </span>
                    ) : (
                      <span className="text-alerta">Nunca verificado</span>
                    )}
                  </td>
                  <td>{sit(f.id).emAndamento ? <span className="text-tinta-2">Aguardando resposta</span> : <Prazo data={sit(f.id).proxima} />}</td>
                  <td>
                    {sit(f.id).aditivo === "assinado" ? (
                      <Etiqueta tom="ok">Assinado</Etiqueta>
                    ) : sit(f.id).aditivo === "enviado" ? (
                      <Etiqueta tom="alerta">Enviado</Etiqueta>
                    ) : (
                      <Etiqueta tom="perigo">Pendente</Etiqueta>
                    )}
                  </td>
                  <td className="text-right font-mono text-tinta-2">{usoPor(f.id)}</td>
                  <td><Pontuacao impacto={f.impacto} probabilidade={f.probabilidade} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
