// Importa a classificação das medidas de segurança (art. 46) revisada numa planilha:
// uma linha por sistema e controle, com a situação decidida (atende, em parte, não atende ou não se aplica).
// Serve tanto para a planilha que o sistema exporta quanto para planilhas de sugestão com o mesmo cabeçalho.
import { CONTROLES, ROTULO_SITUACAO, normalizarCodigo, type Controles, type SituacaoControle } from "../controles";
import type { Sistema } from "../tipos";
import type { Aba, Celula } from "./xlsx";

const normalizar = (s: Celula) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

/** Lê a decisão escrita na célula. "pular" = em branco ou ainda por verificar. */
export function lerSituacao(valor: Celula): SituacaoControle | "pular" | null {
  const t = normalizar(valor).replace(/\.$/, "");
  if (!t || /^(verificar|a verificar|a classificar|pendente|\?|-)$/.test(t)) return "pular";
  if (/^(atende|sim|ok|atende totalmente)$/.test(t)) return "atende";
  if (/^(em parte|parcial|parcialmente|atende em parte|atende parcialmente)$/.test(t)) return "parcial";
  if (/^(nao atende|nao)$/.test(t)) return "nao";
  if (/^(nao se aplica|n\/a|na|nao aplicavel)$/.test(t)) return "na";
  return null;
}

type Coluna = "sistema" | "controle" | "decisao" | "sugestao" | "descricao";
const CABECALHOS: [Coluna, RegExp][] = [
  ["sistema", /^sistema$/],
  ["controle", /^(controle|codigo|cod\.?|item)$/],
  ["decisao", /^(sua decisao|decisao|situacao|classificacao)$/],
  ["sugestao", /^sugestao/],
  ["descricao", /^(o que esta na planilha|descricao|como e feito|resposta)/],
];

function acharCabecalho(aba: Aba) {
  for (let i = 0; i < Math.min(aba.linhas.length, 30); i++) {
    const cols: Partial<Record<Coluna, number>> = {};
    aba.linhas[i].forEach((c, j) => {
      const t = normalizar(c);
      for (const [nome, re] of CABECALHOS) if (cols[nome] === undefined && re.test(t)) cols[nome] = j;
    });
    if (cols.sistema !== undefined && cols.controle !== undefined && (cols.decisao !== undefined || cols.sugestao !== undefined))
      return { linha: i, cols };
  }
  return null;
}

export interface Alteracao {
  sistemaId: string;
  sistema: string;
  codigo: string;
  de: SituacaoControle | null;
  para: SituacaoControle;
  origem: "decisao" | "sugestao";
}

export interface ResumoClassificacao {
  aba: string;
  /** a planilha tem coluna de sugestão (permite usar a sugestão quando a decisão está em branco) */
  temSugestao: boolean;
  linhas: number;
  novas: number;
  alteradas: number;
  iguais: number;
  pendentes: number;
  porSugestao: number;
  porSistema: { nome: string; total: number }[];
  /** classificações já feitas no sistema que a planilha vai trocar */
  trocas: { sistema: string; codigo: string; de: string; para: string }[];
  avisos: string[];
}

export function interpretarClassificacao(abas: Aba[], sistemas: Sistema[], usarSugestao: boolean) {
  let achado: { aba: Aba; linha: number; cols: Partial<Record<Coluna, number>> } | null = null;
  for (const aba of abas) {
    const c = acharCabecalho(aba);
    if (c) {
      achado = { aba, ...c };
      break;
    }
  }
  if (!achado)
    return { erro: "Não encontrei uma aba com as colunas Sistema, Controle e Sua decisão (ou Situação)." } as const;

  const { aba, linha, cols } = achado;
  const porNome = new Map(sistemas.map((s) => [normalizar(s.nome), s]));
  const validos = new Set(CONTROLES.map((c) => c.codigo));
  const avisos: string[] = [];
  const naoEncontrados = new Set<string>();
  const alteracoes = new Map<string, Alteracao>();
  const descricoes = new Map<string, string>();
  let linhas = 0;
  let pendentes = 0;

  for (let i = linha + 1; i < aba.linhas.length; i++) {
    const l = aba.linhas[i] ?? [];
    const nomeSistema = String(l[cols.sistema!] ?? "").trim();
    const codigoBruto = l[cols.controle!];
    if (!nomeSistema && (codigoBruto === null || codigoBruto === undefined)) continue;
    linhas++;
    const n = i + 1;

    const sistema = porNome.get(normalizar(nomeSistema));
    if (!sistema) {
      naoEncontrados.add(nomeSistema || "(sem nome)");
      continue;
    }
    // Código lido como número pelo Excel (ex.: 8.1 vira 8.1, mas 8.10 vira 8.1): aceita o texto quando houver.
    const codigo = normalizarCodigo(typeof codigoBruto === "number" ? String(codigoBruto) : String(codigoBruto ?? "").replace(/^#/, ""));
    if (!validos.has(codigo)) {
      avisos.push(`Linha ${n}: controle “${codigoBruto ?? ""}” não existe no Anexo A.`);
      continue;
    }

    let origem: Alteracao["origem"] = "decisao";
    let situacao = cols.decisao !== undefined ? lerSituacao(l[cols.decisao]) : "pular";
    if (situacao === null) {
      avisos.push(`Linha ${n} (${sistema.nome}, ${codigo}): não reconheci a decisão “${l[cols.decisao!]}”. Use Atende, Em parte, Não atende ou Não se aplica.`);
      continue;
    }
    if (situacao === "pular" && usarSugestao && cols.sugestao !== undefined) {
      const s = lerSituacao(l[cols.sugestao]);
      if (s && s !== "pular") {
        situacao = s;
        origem = "sugestao";
      }
    }
    if (situacao === "pular") {
      pendentes++;
      continue;
    }

    const chave = `${sistema.id}|${codigo}`;
    if (alteracoes.has(chave)) avisos.push(`Linha ${n}: ${sistema.nome}, ${codigo} aparece mais de uma vez; vale a última linha.`);
    alteracoes.set(chave, { sistemaId: sistema.id, sistema: sistema.nome, codigo, de: sistema.controles?.[codigo]?.situacao ?? null, para: situacao, origem });
    const desc = cols.descricao !== undefined ? String(l[cols.descricao] ?? "").trim() : "";
    if (desc) descricoes.set(chave, desc.slice(0, 2000));
  }

  for (const nome of naoEncontrados) avisos.unshift(`Sistema “${nome}” não está cadastrado neste cliente; as linhas dele foram ignoradas.`);

  const lista = [...alteracoes.values()];
  const mudam = lista.filter((a) => a.de !== a.para);

  // Monta os controles finais de cada sistema: mantém o que já existe e só troca a situação.
  const atualizados = new Map<string, Controles>();
  for (const a of mudam) {
    const sistema = sistemas.find((s) => s.id === a.sistemaId)!;
    const atual = atualizados.get(a.sistemaId) ?? { ...(sistema.controles ?? {}) };
    const anterior = atual[a.codigo];
    const descricao = anterior?.descricao || descricoes.get(`${a.sistemaId}|${a.codigo}`);
    atual[a.codigo] = descricao ? { situacao: a.para, descricao } : { situacao: a.para };
    atualizados.set(a.sistemaId, atual);
  }

  const contagem = new Map<string, number>();
  for (const a of mudam) contagem.set(a.sistema, (contagem.get(a.sistema) ?? 0) + 1);

  const resumo: ResumoClassificacao = {
    aba: aba.nome,
    temSugestao: cols.sugestao !== undefined && cols.decisao !== undefined,
    linhas,
    novas: mudam.filter((a) => a.de === null).length,
    alteradas: mudam.filter((a) => a.de !== null).length,
    iguais: lista.length - mudam.length,
    pendentes,
    porSugestao: mudam.filter((a) => a.origem === "sugestao").length,
    porSistema: [...contagem].map(([nome, total]) => ({ nome, total })),
    trocas: mudam
      .filter((a) => a.de !== null)
      .map((a) => ({ sistema: a.sistema, codigo: a.codigo, de: ROTULO_SITUACAO[a.de!], para: ROTULO_SITUACAO[a.para] })),
    avisos,
  };
  return { resumo, atualizados };
}
