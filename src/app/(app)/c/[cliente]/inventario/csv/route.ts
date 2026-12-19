import { listarProcessos, obterCliente } from "@/lib/dados";
import { fornecedores, sistemas } from "@/lib/dados/inventario";
import { ROTULOS, artigoBaseLegal, gerarSlug, rotuloBaseLegal } from "@/lib/lgpd";
import { pontuacao } from "@/lib/risco";

// Exporta o inventário em CSV, na ordem de colunas do Mapa de Dados Pessoais
// (separador ";" e BOM para abrir direto no Excel em português).
export async function GET(_req: Request, ctx: RouteContext<"/c/[cliente]/inventario/csv">) {
  const { cliente: id } = await ctx.params;
  const cliente = await obterCliente(id);
  if (!cliente) return new Response("Cliente não encontrado", { status: 404 });
  const [processos, listaSistemas, listaFornecedores] = await Promise.all([listarProcessos(id), sistemas.listar(id), fornecedores.listar(id)]);
  const nomes = (ids: string[] | undefined, lista: { id: string; nome: string }[]) =>
    (ids ?? []).map((i) => lista.find((x) => x.id === i)?.nome).filter(Boolean).join(", ");
  const simNao = (v: boolean | null | undefined) => (v === true ? "Sim" : v === false ? "Não" : "");

  const celula = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const linhas = [
    [
      "ID", "Área", "Processo", "Descrição do processo", "Propósito", "Titulares", "Volume de dados", "Dados pessoais", "Tipo de dado",
      "Meio", "Papel", "Onde fica armazenado", "Quem pode acessar", "Responsável pelo processo", "Observações", "Tratamento realizado",
      "Finalidade", "Frequência", "Base legal", "Fulcro", "Detalhamento", "Tempo de retenção", "Base legal da retenção",
      "Transferência interna", "Transferência externa", "Transferência internacional", "Sistemas", "Fornecedores",
      "Precisa de consentimento", "Quando coleta", "Onde coleta", "Pode ser excluído sob demanda", "Riscos relacionados",
      "Impacto", "Probabilidade", "Pontuação", "Nível de risco", "Ação de resposta ou controle", "Prazo", "Responsável pela ação",
    ],
    ...processos.map((p) => [
      p.codigo, p.area, p.nome, p.descricao, p.proposito, p.categorias_titulares.join(", "), p.volume, p.dados_pessoais.join(", "),
      p.dados_sensiveis ? "Sensível" : "Pessoal", p.meio, p.papel, p.infraestrutura, p.acesso, p.responsavel, p.observacoes,
      (p.tratamentos ?? []).join(", "), p.finalidade, p.frequencia, rotuloBaseLegal(p.base_legal), artigoBaseLegal(p.base_legal),
      p.detalhamento_base, p.retencao, p.base_retencao, p.transferencia_interna, p.compartilhamento,
      p.transferencia_internacional ? "Sim" : "Não", nomes(p.sistema_ids, listaSistemas), nomes(p.fornecedor_ids, listaFornecedores),
      simNao(p.precisa_consentimento), p.quando_coleta, p.onde_coleta, simNao(p.exclusao_possivel), p.risco_descricao,
      p.impacto, p.probabilidade, pontuacao(p.impacto, p.probabilidade), ROTULOS.risco[p.risco], p.acao_controle, p.acao_prazo, p.acao_responsavel,
    ]),
  ];
  const csv = "\uFEFF" + linhas.map((l) => l.map(celula).join(";")).join("\r\n");
  const nome = `inventario-${gerarSlug(cliente.nome_fantasia ?? cliente.razao_social)}.csv`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nome}"`,
    },
  });
}
