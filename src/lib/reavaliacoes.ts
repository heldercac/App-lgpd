// Reavaliações periódicas do programa de governança (art. 50, § 2º, I, h: monitoramento contínuo
// e avaliações periódicas). A LGPD não fixa prazos; as regras abaixo são as do programa da consultoria.
import { situacaoOperador } from "./operadores";
import { DIAS_EFICACIA, coberturaPorArea, situacaoEficacia } from "./acoes-educativas";
import type { SiteCookies, AcaoEducativa, Avaliacao, Documento, Fornecedor, Processo, RelatorioImpacto, RevisaoRiscos, AvaliacaoLegitimoInteresse, TransferenciaInternacional } from "./tipos";

export type TipoReavaliacao = "operador" | "documento" | "diagnostico" | "registro" | "riscos" | "impacto" | "legitimo" | "transferencia" | "educacao" | "cookies";
export type SituacaoReavaliacao = "vencida" | "proxima" | "aguardando" | "em_dia";

export const TIPOS_REAVALIACAO: Record<TipoReavaliacao, { rotulo: string; regra: string }> = {
  operador: { rotulo: "Operador ou controlador", regra: "12 meses (criticidade ou risco alto), 36 meses (demais), 90 dias se reprovado" },
  documento: { rotulo: "Documento", regra: "Data de revisão definida na aprovação" },
  diagnostico: { rotulo: "Diagnóstico", regra: "12 meses após o último diagnóstico respondido" },
  registro: { rotulo: "Registro das operações", regra: "Cada operação revisada pelo menos a cada 12 meses" },
  riscos: { rotulo: "Mapa de riscos", regra: "Revisão semestral, com propostas em até 30 dias" },
  impacto: { rotulo: "Relatório de impacto", regra: "Data de revisão definida na aprovação (padrão: 12 meses)" },
  legitimo: { rotulo: "Legítimo interesse", regra: "Data de revisão definida na aprovação (padrão: 12 meses)" },
  transferencia: { rotulo: "Transferência internacional", regra: "12 meses após a avaliação, ou a data definida nela" },
  cookies: { rotulo: "Cookies", regra: "Lista de cookies de cada site conferida a cada 12 meses" },
  educacao: { rotulo: "Ações educativas", regra: "Cada área do registro: 12 meses após a última ação; eficácia 30 dias após a ação" },
};

export const SITUACOES_REAVALIACAO: Record<SituacaoReavaliacao, { rotulo: string; tom: "perigo" | "alerta" | "info" | "ok" }> = {
  vencida: { rotulo: "Vencida", tom: "perigo" },
  aguardando: { rotulo: "Aguardando resposta", tom: "info" },
  proxima: { rotulo: "Próxima", tom: "alerta" },
  em_dia: { rotulo: "Em dia", tom: "ok" },
};

export interface Reavaliacao {
  tipo: TipoReavaliacao;
  cliente_id: string;
  /** data-limite AAAA-MM-DD */
  data: string;
  titulo: string;
  detalhe: string;
  situacao: SituacaoReavaliacao;
  /** relativo a /c/<cliente>/ */
  href: string;
}

export interface FontesReavaliacao {
  cliente_id: string;
  fornecedores: Fornecedor[];
  documentos: Documento[];
  avaliacoes: Avaliacao[];
  processos: Processo[];
  revisoesRiscos?: RevisaoRiscos[];
  relatoriosImpacto?: RelatorioImpacto[];
  avaliacoesLegitimo?: AvaliacaoLegitimoInteresse[];
  transferencias?: TransferenciaInternacional[];
  acoesEducativas?: AcaoEducativa[];
  sitesCookies?: SiteCookies[];
}

/** Janela em que uma reavaliação passa a aparecer como "próxima". */
export const JANELA_PADRAO = 60;
const MESES_DIAGNOSTICO = 12;
const MESES_REGISTRO = 12;

const dia = (d: string) => d.slice(0, 10);
function somarMeses(data: string, meses: number) {
  const d = new Date(`${dia(data)}T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + meses);
  return d.toISOString().slice(0, 10);
}
function somarDias(data: string, dias: number) {
  return new Date(Date.parse(`${dia(data)}T12:00:00Z`) + dias * 86_400_000).toISOString().slice(0, 10);
}
const br = (d: string) => dia(d).split("-").reverse().join("/");

export function reavaliacoesDoCliente(f: FontesReavaliacao, hoje: string, janela = JANELA_PADRAO): Reavaliacao[] {
  const limite = somarDias(hoje, janela);
  const situacao = (data: string): SituacaoReavaliacao => (data < hoje ? "vencida" : data <= limite ? "proxima" : "em_dia");
  const r: Reavaliacao[] = [];

  for (const o of f.fornecedores) {
    const s = situacaoOperador(o, f.avaliacoes);
    const base = { tipo: "operador" as const, cliente_id: f.cliente_id, titulo: o.nome, href: `inventario/fornecedores/${o.id}` };
    if (s.emAndamento) {
      r.push({ ...base, data: s.proxima, situacao: "aguardando", detalhe: `Questionário enviado em ${br(s.emAndamento.criado_em)}, ainda sem resposta` });
    } else {
      const detalhe = s.ultima ? `Última verificação em ${br(s.ultima.data)}: ${s.ultima.resultado.toLowerCase()}` : "Nunca verificado";
      r.push({ ...base, data: s.proxima, situacao: situacao(s.proxima), detalhe });
    }
  }

  for (const d of f.documentos) {
    if (d.situacao !== "aprovado" || !d.proxima_revisao) continue;
    r.push({
      tipo: "documento",
      cliente_id: f.cliente_id,
      data: d.proxima_revisao,
      titulo: d.codigo ? `${d.codigo} · ${d.titulo}` : d.titulo,
      detalhe: `Versão ${d.versao}, aprovada em ${br(d.aprovado_em ?? d.atualizado_em)}`,
      situacao: situacao(d.proxima_revisao),
      href: `documentos/${d.id}`,
    });
  }

  const diagnosticos = f.avaliacoes.filter((a) => a.modelo === "diagnostico-situacional");
  const ultimo = diagnosticos
    .filter((a) => a.situacao === "respondida" && a.respondida_em)
    .sort((a, b) => b.respondida_em!.localeCompare(a.respondida_em!))[0];
  if (ultimo) {
    const data = somarMeses(ultimo.respondida_em!, MESES_DIAGNOSTICO);
    const aberto = diagnosticos.find((a) => a.situacao === "aberta" && a.criado_em > ultimo.respondida_em!);
    r.push({
      tipo: "diagnostico",
      cliente_id: f.cliente_id,
      data,
      titulo: "Diagnóstico de maturidade",
      detalhe: aberto ? `Novo diagnóstico enviado em ${br(aberto.criado_em)}, ainda sem resposta` : `Último respondido em ${br(ultimo.respondida_em!)}`,
      situacao: aberto ? "aguardando" : situacao(data),
      href: aberto ? `diagnosticos/${aberto.id}` : "diagnosticos",
    });
  }

  // Registro das operações: uma linha por cliente, com a operação revisada há mais tempo
  const revisoes = f.processos.map((p) => ({ p, data: somarMeses(p.atualizado_em, MESES_REGISTRO) })).sort((a, b) => a.data.localeCompare(b.data));
  if (revisoes.length) {
    const vencidas = revisoes.filter((x) => x.data < hoje);
    const proximas = revisoes.filter((x) => x.data >= hoje && x.data <= limite);
    const primeira = revisoes[0];
    const n = vencidas.length || proximas.length;
    r.push({
      tipo: "registro",
      cliente_id: f.cliente_id,
      data: primeira.data,
      titulo: n > 1 ? `${n} operações de tratamento` : primeira.p.nome,
      detalhe:
        n > 1
          ? `A mais antiga: ${primeira.p.nome}, revisada em ${br(primeira.p.atualizado_em)}`
          : `Revisada em ${br(primeira.p.atualizado_em)}`,
      situacao: situacao(primeira.data),
      href: n > 1 || !vencidas.length ? "inventario" : `inventario/${primeira.p.id}`,
    });
  }

  // Mapa de riscos: próxima revisão marcada na última; sem revisão e com riscos analisados, pendente desde já
  if (f.revisoesRiscos) {
    const ultima = [...f.revisoesRiscos].sort((a, b) => b.realizada_em.localeCompare(a.realizada_em))[0];
    const temRiscos = f.processos.some((p) => p.impacto) || f.fornecedores.some((o) => o.impacto);
    if (ultima)
      r.push({ tipo: "riscos", cliente_id: f.cliente_id, data: ultima.proxima_em, titulo: "Revisão do mapa de riscos", detalhe: `Última em ${br(ultima.realizada_em)}`, situacao: situacao(ultima.proxima_em), href: "riscos/revisoes" });
    else if (temRiscos)
      r.push({ tipo: "riscos", cliente_id: f.cliente_id, data: hoje, titulo: "Revisão do mapa de riscos", detalhe: "Nenhuma revisão registrada", situacao: "vencida", href: "riscos/revisoes" });
  }

  // Relatórios de impacto aprovados: revisão na data marcada na aprovação
  for (const ri of f.relatoriosImpacto ?? []) {
    if (!ri.versao || !ri.proxima_revisao) continue;
    r.push({
      tipo: "impacto",
      cliente_id: f.cliente_id,
      data: ri.proxima_revisao,
      titulo: ri.codigo ? `${ri.codigo} · ${ri.titulo}` : ri.titulo,
      detalhe: `Versão ${ri.versao}, aprovada em ${br(ri.aprovado_em ?? ri.atualizado_em)}${ri.situacao !== "aprovado" ? " · nova versão em elaboração" : ""}`,
      situacao: situacao(ri.proxima_revisao),
      href: `impacto/${ri.id}`,
    });
  }

  // Avaliações de legítimo interesse aprovadas, enquanto a operação ainda usa essa hipótese legal
  for (const li of f.avaliacoesLegitimo ?? []) {
    if (!li.versao || !li.proxima_revisao) continue;
    const p = f.processos.find((x) => x.id === li.processo_id);
    if (!p || p.base_legal !== "legitimo_interesse") continue;
    r.push({
      tipo: "legitimo",
      cliente_id: f.cliente_id,
      data: li.proxima_revisao,
      titulo: li.titulo,
      detalhe: `Versão ${li.versao}, aprovada em ${br(li.aprovado_em ?? li.atualizado_em)}${li.situacao !== "aprovado" ? " · nova versão em elaboração" : ""}`,
      situacao: situacao(li.proxima_revisao),
      href: `legitimo-interesse/${li.id}`,
    });
  }

  for (const t of f.transferencias ?? []) {
    if (!t.proxima_revisao) continue;
    r.push({
      tipo: "transferencia",
      cliente_id: f.cliente_id,
      data: t.proxima_revisao,
      titulo: `${t.destinatario}${t.paises ? ` (${t.paises})` : ""}`,
      detalhe: t.avaliado_em ? `Avaliada em ${br(t.avaliado_em)}` : "Sem avaliação registrada",
      situacao: situacao(t.proxima_revisao),
      href: `transferencias/${t.id}`,
    });
  }

  // Ações educativas: uma linha por área do registro e uma por avaliação de eficácia pendente
  if (f.acoesEducativas) {
    for (const c of coberturaPorArea(f.processos, f.acoesEducativas, hoje, janela)) {
      r.push({
        tipo: "educacao",
        cliente_id: f.cliente_id,
        data: c.proxima,
        titulo: `Área ${c.area}`,
        detalhe: c.ultima
          ? `Última ação em ${br(c.ultima.data!)}${c.planejada ? ` · próxima planejada para ${br(c.planejada.data!)}` : ""}`
          : c.planejada
            ? `Nunca recebeu · planejada para ${br(c.planejada.data!)}`
            : "Nunca recebeu ação educativa",
        situacao: c.situacao === "em_dia" ? "em_dia" : c.situacao === "proxima" ? "proxima" : "vencida",
        href: c.planejada ? `acoes-educativas/${c.planejada.id}` : "acoes-educativas",
      });
    }
    for (const a of f.acoesEducativas) {
      const ef = situacaoEficacia(a, hoje);
      if (ef !== "aguardando" && ef !== "vencida") continue;
      const data = a.eficacia_prevista ?? somarDias(a.data!, DIAS_EFICACIA);
      r.push({ tipo: "educacao", cliente_id: f.cliente_id, data, titulo: `Eficácia: ${a.titulo}`, detalhe: `Ação realizada em ${br(a.data!)}`, situacao: situacao(data), href: `acoes-educativas/${a.id}` });
    }
  }

  for (const s of f.sitesCookies ?? []) {
    if (!s.ativo) continue;
    const data = s.proxima_revisao ?? hoje;
    r.push({
      tipo: "cookies",
      cliente_id: f.cliente_id,
      data,
      titulo: s.dominio || s.nome,
      detalhe: s.revisado_em ? `Cookies conferidos em ${br(s.revisado_em)}` : "Lista de cookies nunca conferida",
      situacao: s.proxima_revisao ? situacao(data) : "vencida",
      href: `cookies/${s.id}`,
    });
  }

  return r.sort((a, b) => a.data.localeCompare(b.data));
}

/** Ordem de atenção: vencidas, aguardando resposta, próximas, em dia. */
export const ordemSituacao: Record<SituacaoReavaliacao, number> = { vencida: 0, aguardando: 1, proxima: 2, em_dia: 3 };
