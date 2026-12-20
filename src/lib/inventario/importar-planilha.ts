// Converte uma planilha de inventário de dados (Excel) em registros do sistema.
// As colunas são reconhecidas pelo título, não pela posição, e aceitam os nomes
// usados em modelos de mercado (ex.: "Fulcro", "Transferências", "DPO"). Ao gravar,
// tudo passa a usar os termos da LGPD.
import { baseLegalDeSensivel } from "../lgpd";
import { nivel } from "../risco";
import { CONTROLES, classificarDescricao, normalizarCodigo, type Controles } from "../controles";
import type { Compartilhamento, Fornecedor, NovoProcesso, Processo, Sistema } from "../tipos";
import type { LoteImportacao } from "../dados/inventario";
import type { Aba, Celula } from "./xlsx";

export const normalizar = (s: unknown) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

type Regra = { campo: string; igual?: string[]; comeca?: string[]; contem?: string[] };

/** Descobre, pelo título, em que coluna está cada campo. A primeira regra que casar fica com a coluna. */
function mapearColunas(cabecalho: Celula[], regras: Regra[]) {
  const mapa: Record<string, number> = {};
  const usadas = new Set<number>();
  for (const regra of regras) {
    cabecalho.forEach((c, i) => {
      if (mapa[regra.campo] !== undefined || usadas.has(i) || c === null) return;
      const h = normalizar(c).replace(/\(.*?\)/g, "").trim();
      const ok =
        regra.igual?.some((x) => h === x) ||
        regra.comeca?.some((x) => h.startsWith(x)) ||
        regra.contem?.some((x) => h.includes(x));
      if (ok) {
        mapa[regra.campo] = i;
        usadas.add(i);
      }
    });
  }
  return mapa;
}

function acharCabecalho(aba: Aba, obrigatorios: string[]) {
  for (let i = 0; i < Math.min(aba.linhas.length, 30); i++) {
    const textos = aba.linhas[i].map((c) => normalizar(c));
    if (obrigatorios.every((o) => textos.some((t) => t.startsWith(o)))) return i;
  }
  return -1;
}

const REGRAS_RISCO: Regra[] = [
  { campo: "impacto", contem: ["impacto"] },
  { campo: "probabilidade", contem: ["probabilidade"] },
  { campo: "acao_controle", comeca: ["acao de resposta", "para todos os riscos", "acao", "mitigacao", "tratamento do risco"] },
  { campo: "acao_prazo", igual: ["prazo"] },
  { campo: "acao_responsavel", igual: ["responsavel"] },
  { campo: "risco_descricao", comeca: ["riscos relacionados", "se foi identificado risco", "risco identificado", "descricao do risco"] },
];

const REGRAS_PROCESSO: Regra[] = [
  { campo: "codigo", igual: ["id"] },
  { campo: "area", igual: ["area", "setor", "departamento"] },
  { campo: "nome", igual: ["processo", "atividade", "processo de tratamento"] },
  { campo: "descricao", comeca: ["descricao do processo"] },
  { campo: "proposito", comeca: ["proposito"] },
  { campo: "titulares", comeca: ["natureza do dado", "titular", "categoria de titulares"] },
  { campo: "volume", comeca: ["volume"] },
  { campo: "dados", comeca: ["descricao dos dados", "dados pessoais", "dados tratados"] },
  { campo: "tipo", comeca: ["tipo de dado"] },
  { campo: "meio", comeca: ["meio do dado", "meio"] },
  { campo: "papel", igual: ["papel"] },
  { campo: "infraestrutura", comeca: ["infraestrutura"] },
  { campo: "acesso", comeca: ["quem pode acessar"] },
  { campo: "responsavel", comeca: ["responsavel pelo processo"] },
  { campo: "observacoes", comeca: ["observacoes"] },
  { campo: "tratamentos", comeca: ["tratamento realizado", "operacoes de tratamento"] },
  { campo: "finalidade", comeca: ["finalidade"] },
  { campo: "frequencia", comeca: ["frequencia"] },
  { campo: "fulcro", comeca: ["fulcro", "artigo da base legal"] },
  { campo: "base_retencao", comeca: ["base legal para o periodo", "base legal da retencao"] },
  { campo: "base_legal", igual: ["base legal", "hipotese legal"] },
  { campo: "detalhamento_base", comeca: ["detalhamento"] },
  { campo: "retencao", comeca: ["tempo de retencao", "prazo de retencao", "retencao"] },
  { campo: "transferencia_interna", comeca: ["transferencia interna"] },
  { campo: "compartilhamento", comeca: ["transferencia externa", "compartilhamento"] },
  { campo: "sistemas", igual: ["sistemas", "sistema"] },
  { campo: "fornecedores", comeca: ["fornecedores", "operadores"] },
  { campo: "precisa_consentimento", comeca: ["precisa de termo", "precisa de consentimento"] },
  { campo: "quando_coleta", comeca: ["quando coleta"] },
  { campo: "onde_coleta", comeca: ["onde coleta"] },
  { campo: "exclusao_possivel", comeca: ["pode ser excluido"] },
  ...REGRAS_RISCO,
];

const REGRAS_TRANSFERENCIA: Regra[] = [
  { campo: "codigo", igual: ["id"] },
  { campo: "processo", igual: ["processo"] },
  { campo: "area", igual: ["area"] },
  { campo: "origem", comeca: ["de onde veio"] },
  { campo: "destino", comeca: ["quem recebe", "destino", "para onde"] },
  { campo: "dados", comeca: ["descricao do dado"] },
  { campo: "tipo", comeca: ["tipo de conteudo", "tipo de dado"] },
  { campo: "meio", comeca: ["meio do dado"] },
  { campo: "volume", comeca: ["numero de registros", "volume"] },
  { campo: "frequencia", comeca: ["frequencia"] },
  { campo: "metodo", comeca: ["metodo"] },
  { campo: "observacoes", comeca: ["observacoes"] },
  { campo: "internacional", comeca: ["a informacao e processada ou armazenada fora", "fora do brasil"] },
  { campo: "existe_risco", comeca: ["considerando as perguntas", "existe risco"] },
  ...REGRAS_RISCO,
];

const REGRAS_SISTEMA: Regra[] = [
  { campo: "nome", comeca: ["sistemas", "sistema", "nome do sistema"] },
  { campo: "hospedagem", comeca: ["hospedagem"] },
  { campo: "certificacoes", comeca: ["certificados", "certificacoes"] },
  { campo: "responsavel_ambiente", comeca: ["responsavel pelo servidor", "responsavel pelo ambiente"] },
  { campo: "responsavel_operacao", comeca: ["responsavel pela operacao"] },
  { campo: "localizacao", comeca: ["localizacao", "pais"] },
  { campo: "observacoes", comeca: ["observacoes"] },
  ...REGRAS_RISCO,
];

const REGRAS_FORNECEDOR: Regra[] = [
  { campo: "codigo", igual: ["id"] },
  { campo: "nome", igual: ["empresa", "fornecedor", "nome"] },
  { campo: "papel", igual: ["papel", "agente de tratamento", "tipo de agente", "classificacao lgpd"] },
  { campo: "razao_social", comeca: ["razao social"] },
  { campo: "cnpj", igual: ["cnpj"] },
  { campo: "contrato", comeca: ["no do contrato", "numero do contrato", "contrato"] },
  { campo: "area", igual: ["area"] },
  { campo: "objeto", comeca: ["objeto"] },
  { campo: "inicio", comeca: ["data inicio", "inicio"] },
  { campo: "vigencia", comeca: ["prazo de vigencia", "vigencia"] },
  { campo: "renovacao", comeca: ["renovacao"] },
  { campo: "criticidade", comeca: ["criticidade"] },
  { campo: "tipos_dados", comeca: ["tipo de dados"] },
  { campo: "comentarios", comeca: ["comentarios"] },
  { campo: "encarregado_nome", comeca: ["nome do dpo", "encarregado", "nome do encarregado"] },
  { campo: "encarregado_email", comeca: ["e-mail dpo", "email dpo", "e-mail do dpo", "e-mail do encarregado", "email do encarregado"] },
  { campo: "qualificacao_tipo", igual: ["tipo", "tipo de qualificacao"] },
  { campo: "qualificacao_data", igual: ["data", "data da qualificacao"] },
  { campo: "qualificacao_resultado", igual: ["resultado", "resultado da qualificacao"] },
  ...REGRAS_RISCO,
];

// ----------------------------------------------------------- conversões

/** Coluna opcional de papel: “controlador conjunto”, “controlador” ou, na falta, operador. */
function papelDoTexto(v: string | null): "operador" | "controlador" | "controlador_conjunto" {
  const t = normalizar(v ?? "");
  if (t.includes("conjunt")) return "controlador_conjunto";
  if (t.startsWith("controlador")) return "controlador";
  return "operador";
}

const VAZIOS = new Set(["", "-", "--", "n/a", "na", "nao se aplica", "null", "nenhum", "nenhuma", "#ref!", "#n/a"]);

function texto(v: Celula | undefined): string | null {
  if (v === null || v === undefined) return null;
  const s = String(v).replace(/\r/g, "").replace(/[ \t]+/g, " ").trim();
  return VAZIOS.has(normalizar(s)) ? null : s;
}

function lista(v: Celula | undefined): string[] {
  const t = texto(v);
  if (!t) return [];
  return t
    .split(/[;,\n/]| e (?=[A-ZÁÉÍÓÚ])/)
    .map((x) => x.trim().replace(/\.$/, ""))
    .filter((x) => x && !VAZIOS.has(normalizar(x)));
}

function simNao(v: Celula | undefined): boolean | null {
  const t = normalizar(texto(v));
  if (!t) return null;
  if (t.startsWith("sim") || t.includes("possivel") && !t.includes("nao")) return true;
  if (t.startsWith("nao") || t.includes("impossivel")) return false;
  return null;
}

function nota(v: Celula | undefined): number | null {
  const n = Number(texto(v)?.replace(",", "."));
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
}

function data(v: Celula | undefined): string | null {
  if (typeof v === "number" && v > 20000 && v < 80000) {
    return new Date(Math.round((v - 25569) * 86_400_000)).toISOString().slice(0, 10);
  }
  const t = texto(v);
  const m = t && /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/.exec(t);
  if (m) {
    const ano = m[3].length === 2 ? `20${m[3]}` : m[3];
    return `${ano}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  }
  return t && /^\d{4}-\d{2}-\d{2}/.test(t) ? t.slice(0, 10) : null;
}

/** Converte o nome da operação usado na planilha para o termo do art. 5º, X. */
function operacaoLgpd(s: string) {
  const t = normalizar(s);
  const mapa: [RegExp, string][] = [
    [/exclus|apaga|descart|delet/, "Eliminação"],
    [/compartilh|envio|repasse/, "Comunicação"],
    [/alter|atualiza|correc/, "Modificação"],
    [/arquiv/, "Arquivamento"],
    [/armazen|guard/, "Armazenamento"],
    [/consult|visualiz|acesso/, "Acesso"],
    [/uso|utiliza/, "Utilização"],
    [/receb|recep/, "Recepção"],
    [/transmi/, "Transmissão"],
    [/transfer/, "Transferência"],
    [/copia|reprodu/, "Reprodução"],
    [/coleta|captura|cadastro/, "Coleta"],
  ];
  return mapa.find(([r]) => r.test(t))?.[1] ?? capitalizar(s);
}

function capitalizar(s: string) {
  return s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s;
}

/** Converte a base legal escrita (e o artigo, se houver) para o código usado no sistema. */
export function converterBaseLegal(base: string | null, fulcro: string | null, sensivel: boolean): string | null {
  const f = normalizar(fulcro);
  const art11 = /art\.?\s*11,?\s*(i{1,2})\b(?:,?\s*['"‘’]?([a-g])['"‘’]?)?/.exec(f);
  if (art11) {
    if (art11[1] === "i") return "art11_consentimento";
    const alinea: Record<string, string> = { a: "obrigacao_legal", b: "politicas_publicas", c: "pesquisa", d: "exercicio_direitos", e: "protecao_vida", f: "tutela_saude", g: "prevencao_fraude" };
    if (art11[2]) return `art11_${alinea[art11[2]]}`;
  }
  const art7 = /art\.?\s*7.?,?\s*(x|ix|viii|vii|vi|v|iv|iii|ii|i)\b/.exec(f);
  const incisos: Record<string, string> = { i: "consentimento", ii: "obrigacao_legal", iii: "politicas_publicas", iv: "pesquisa", v: "contrato", vi: "exercicio_direitos", vii: "protecao_vida", viii: "tutela_saude", ix: "legitimo_interesse", x: "protecao_credito" };

  const b = normalizar(base);
  let valor: string | null = null;
  if (b.includes("especifico e destacado")) valor = "art11_consentimento";
  else if (b.includes("prevencao a fraude") || b.includes("seguranca do titular")) valor = "art11_prevencao_fraude";
  else if (b.includes("consentimento")) valor = "consentimento";
  else if (b.includes("obrigacao legal") || b.includes("regulatoria")) valor = "obrigacao_legal";
  else if (b.includes("politicas publicas") || b.includes("administracao publica")) valor = "politicas_publicas";
  else if (b.includes("pesquisa") || b.includes("estudos")) valor = "pesquisa";
  else if (b.includes("contrato")) valor = b.includes("exercicio regular") ? "exercicio_direitos" : "contrato";
  else if (b.includes("exercicio regular")) valor = "exercicio_direitos";
  else if (b.includes("protecao da vida") || b.includes("protecao a vida") || b.includes("incolumidade")) valor = "protecao_vida";
  else if (b.includes("tutela da saude")) valor = "tutela_saude";
  else if (b.includes("legitimo interesse")) valor = "legitimo_interesse";
  else if (b.includes("credito")) valor = "protecao_credito";
  else if (art7) valor = incisos[art7[1]];
  if (!valor) return null;

  // Dado sensível: usa a hipótese equivalente do art. 11 quando existe
  if (sensivel && !baseLegalDeSensivel(valor)) {
    const equivalente: Record<string, string> = {
      consentimento: "art11_consentimento",
      obrigacao_legal: "art11_obrigacao_legal",
      politicas_publicas: "art11_politicas_publicas",
      pesquisa: "art11_pesquisa",
      exercicio_direitos: "art11_exercicio_direitos",
      protecao_vida: "art11_protecao_vida",
      tutela_saude: "art11_tutela_saude",
    };
    return equivalente[valor] ?? valor; // contrato, legítimo interesse e crédito não existem no art. 11: fica para revisão
  }
  return valor;
}

function analiseRisco(linha: Celula[], col: Record<string, number>) {
  const v = (c: string) => (col[c] === undefined ? null : linha[col[c]]);
  return {
    risco_descricao: texto(v("risco_descricao")),
    impacto: nota(v("impacto")),
    probabilidade: nota(v("probabilidade")),
    acao_controle: texto(v("acao_controle")),
    acao_prazo: data(v("acao_prazo")),
    acao_responsavel: texto(v("acao_responsavel")),
  };
}

// ------------------------------------------------------------- resultado

export interface ResumoImportacao {
  abas: { nome: string; tipo: string; linhas: number }[];
  novos: { processos: number; compartilhamentos: number; sistemas: number; fornecedores: number };
  /** Medidas de segurança lidas das colunas de controles da aba de sistemas */
  controles: { sistemas: number; descricoes: number; aClassificar: number; atualizados: number };
  ignorados: string[];
  avisos: string[];
  amostra: { nome: string; area: string; base: string | null; risco: string | null }[];
}

export function interpretarPlanilha(
  abas: Aba[],
  clienteId: string,
  existentes: { processos: Processo[]; sistemas: Sistema[]; fornecedores: Fornecedor[] },
): { lote: LoteImportacao; resumo: ResumoImportacao } {
  const lote: LoteImportacao = {
    sistemas: [],
    fornecedores: [],
    processos: [],
    compartilhamentos: [],
    existentes: { sistemas: {}, fornecedores: {}, processos: {} },
    controlesExistentes: [],
  };
  const resumo: ResumoImportacao = { abas: [], novos: { processos: 0, compartilhamentos: 0, sistemas: 0, fornecedores: 0 }, controles: { sistemas: 0, descricoes: 0, aClassificar: 0, atualizados: 0 }, ignorados: [], avisos: [], amostra: [] };

  const linhasDe = (aba: Aba, h: number) => aba.linhas.slice(h + 1).filter((l) => l.some((c) => c !== null && String(c).trim() !== ""));
  const pegar = (linha: Celula[], col: Record<string, number>, campo: string) => (col[campo] === undefined ? null : linha[col[campo]]);

  existentes.sistemas.forEach((s) => (lote.existentes.sistemas[normalizar(s.nome)] = s.id));
  existentes.fornecedores.forEach((f) => (lote.existentes.fornecedores[normalizar(f.nome)] = f.id));
  existentes.processos.forEach((p) => (lote.existentes.processos[`${normalizar(p.area)}|${normalizar(p.nome)}`] = p.id));

  // ---- Sistemas
  for (const aba of abas) {
    const h = acharCabecalho(aba, ["hospedagem"]);
    if (h < 0 || !/sistem/i.test(aba.nome + String(aba.linhas[h].find((c) => c !== null)))) continue;
    const col = mapearColunas(aba.linhas[h], REGRAS_SISTEMA);
    // Colunas de controles: título começa com o código, ex.: "# 5.1 - Políticas…" ou "7.01 Segurança física"
    const conhecidos = new Set(CONTROLES.map((c) => c.codigo));
    const colControles = aba.linhas[h]
      .map((c, i) => [i, /^#?\s*(\d{1,2}\.\d{1,2})\b/.exec(String(c ?? "").trim())?.[1]] as const)
      .filter((x): x is readonly [number, string] => !!x[1] && conhecidos.has(normalizarCodigo(x[1])))
      .map(([i, cod]) => [i, normalizarCodigo(cod)] as const);
    const lerControles = (l: Celula[]) => {
      const r: Controles = {};
      for (const [i, cod] of colControles) {
        const bruto = l[i] === null || l[i] === undefined ? "" : String(l[i]).replace(/\r/g, "").trim();
        if (!bruto) continue;
        const situacao = classificarDescricao(bruto);
        r[cod] = situacao === "na" ? { situacao } : { situacao, descricao: bruto };
        resumo.controles.descricoes++;
        if (!situacao) resumo.controles.aClassificar++;
      }
      if (Object.keys(r).length) resumo.controles.sistemas++;
      return r;
    };
    const linhas = linhasDe(aba, h);
    resumo.abas.push({ nome: aba.nome, tipo: colControles.length ? `Sistemas e ${colControles.length} medidas de segurança` : "Sistemas", linhas: linhas.length });
    for (const l of linhas) {
      const nome = texto(pegar(l, col, "nome"));
      if (!nome) continue;
      const chave = normalizar(nome);
      const idExistente = lote.existentes.sistemas[chave];
      if (idExistente || lote.sistemas.some((s) => s.chave === chave)) {
        // Sistema já cadastrado: só acrescenta as medidas de segurança que ainda não foram avaliadas
        const atual = existentes.sistemas.find((s) => s.id === idExistente)?.controles ?? {};
        const novos = Object.fromEntries(Object.entries(lerControles(l)).filter(([cod]) => !atual[cod]));
        if (idExistente && Object.keys(novos).length) lote.controlesExistentes.push({ id: idExistente, controles: { ...atual, ...novos } });
        else resumo.ignorados.push(`Sistema “${nome}” já cadastrado`);
        continue;
      }
      lote.sistemas.push({
        chave,
        cliente_id: clienteId,
        nome,
        hospedagem: texto(pegar(l, col, "hospedagem")),
        certificacoes: texto(pegar(l, col, "certificacoes")),
        responsavel_ambiente: texto(pegar(l, col, "responsavel_ambiente")),
        responsavel_operacao: texto(pegar(l, col, "responsavel_operacao")),
        localizacao: texto(pegar(l, col, "localizacao")),
        observacoes: texto(pegar(l, col, "observacoes")),
        controles: lerControles(l),
        ...analiseRisco(l, col),
      });
    }
  }

  // ---- Fornecedores
  for (const aba of abas) {
    const h = acharCabecalho(aba, ["empresa"]);
    if (h < 0 || !/fornec/i.test(aba.nome)) continue;
    const col = mapearColunas(aba.linhas[h], REGRAS_FORNECEDOR);
    const linhas = linhasDe(aba, h);
    resumo.abas.push({ nome: aba.nome, tipo: "Operadores e controladores", linhas: linhas.length });
    for (const l of linhas) {
      const nome = texto(pegar(l, col, "nome")) ?? texto(pegar(l, col, "razao_social"));
      if (!nome) continue;
      const chave = normalizar(nome);
      if (lote.existentes.fornecedores[chave] || lote.fornecedores.some((f) => f.chave === chave)) {
        resumo.ignorados.push(`Operador ou controlador “${nome}” já cadastrado`);
        continue;
      }
      lote.fornecedores.push({
        chave,
        cliente_id: clienteId,
        nome: capitalizar(nome),
        papel: papelDoTexto(texto(pegar(l, col, "papel"))),
        razao_social: texto(pegar(l, col, "razao_social")),
        cnpj: texto(pegar(l, col, "cnpj")),
        contrato: texto(pegar(l, col, "contrato")),
        area: texto(pegar(l, col, "area")),
        objeto: texto(pegar(l, col, "objeto")),
        inicio: data(pegar(l, col, "inicio")),
        vigencia: texto(pegar(l, col, "vigencia")),
        renovacao: texto(pegar(l, col, "renovacao")),
        criticidade: texto(pegar(l, col, "criticidade")),
        tipos_dados: texto(pegar(l, col, "tipos_dados")),
        comentarios: texto(pegar(l, col, "comentarios")),
        encarregado_nome: texto(pegar(l, col, "encarregado_nome")),
        encarregado_email: texto(pegar(l, col, "encarregado_email")),
        qualificacao_tipo: texto(pegar(l, col, "qualificacao_tipo")),
        qualificacao_data: data(pegar(l, col, "qualificacao_data")),
        qualificacao_resultado: texto(pegar(l, col, "qualificacao_resultado")),
        ...analiseRisco(l, col),
      });
    }
  }

  // Liga nomes citados no mapa a sistemas/fornecedores (exato ou um contém o outro)
  const todosSistemas = [...Object.keys(lote.existentes.sistemas), ...lote.sistemas.map((s) => s.chave)];
  const todosFornecedores = [...Object.keys(lote.existentes.fornecedores), ...lote.fornecedores.map((f) => f.chave)];
  const naoEncontrados = { sistemas: new Set<string>(), fornecedores: new Set<string>() };
  const resolver = (nomes: string[], chaves: string[], faltando: Set<string>) =>
    nomes
      .map((n) => {
        const k = normalizar(n);
        const achou = chaves.find((c) => c === k) ?? chaves.find((c) => k.length > 3 && (c.includes(k) || k.includes(c)));
        if (!achou) faltando.add(n);
        return achou;
      })
      .filter((x): x is string => !!x);

  // ---- Operações de tratamento
  const porCodigo = new Map<string, string>();
  for (const aba of abas) {
    const h = acharCabecalho(aba, ["processo", "base legal"]);
    if (h < 0) continue;
    const col = mapearColunas(aba.linhas[h], REGRAS_PROCESSO);
    if (col.nome === undefined) continue;
    const linhas = linhasDe(aba, h);
    resumo.abas.push({ nome: aba.nome, tipo: "Operações de tratamento", linhas: linhas.length });
    for (const l of linhas) {
      const nome = texto(pegar(l, col, "nome"));
      if (!nome) continue;
      const area = capitalizar(texto(pegar(l, col, "area")) ?? "Não informada");
      const chave = `${normalizar(area)}|${normalizar(nome)}|${normalizar(texto(pegar(l, col, "descricao")))}`;
      const chaveSimples = `${normalizar(area)}|${normalizar(nome)}`;
      const codigo = texto(pegar(l, col, "codigo"));
      if (lote.existentes.processos[chaveSimples]) {
        resumo.ignorados.push(`Operação “${nome}” (${area}) já existe no registro`);
        continue;
      }
      if (lote.processos.some((p) => p.chave === chave)) continue;

      const tipo = normalizar(texto(pegar(l, col, "tipo")));
      const sensivel = tipo.includes("sensiv");
      const baseTexto = texto(pegar(l, col, "base_legal"));
      const base = converterBaseLegal(baseTexto, texto(pegar(l, col, "fulcro")), sensivel);
      if (!base) resumo.avisos.push(`“${nome}”: base legal não reconhecida (${baseTexto ?? "em branco"}). Revise após importar.`);
      else if (sensivel && !baseLegalDeSensivel(base)) resumo.avisos.push(`“${nome}”: dado pessoal sensível com base legal do art. 7º (${baseTexto}). Escolha uma hipótese do art. 11.`);

      const risco = analiseRisco(l, col);
      const nivelRisco = nivel(risco.impacto, risco.probabilidade);
      const finalidade = texto(pegar(l, col, "finalidade")) ?? texto(pegar(l, col, "proposito")) ?? "A definir";
      const papel = texto(pegar(l, col, "papel"));
      const meio = texto(pegar(l, col, "meio"));

      const processo: NovoProcesso & { chave: string; nomes_sistemas: string[]; nomes_fornecedores: string[] } = {
        chave,
        cliente_id: clienteId,
        codigo,
        nome,
        area,
        descricao: [texto(pegar(l, col, "descricao")), texto(pegar(l, col, "proposito"))].filter(Boolean).join("\n\n") || null,
        proposito: null,
        finalidade,
        base_legal: base ?? "",
        detalhamento_base: texto(pegar(l, col, "detalhamento_base")),
        categorias_titulares: lista(pegar(l, col, "titulares")).map(capitalizar),
        dados_pessoais: lista(pegar(l, col, "dados")),
        dados_sensiveis: sensivel,
        volume: texto(pegar(l, col, "volume")),
        meio: meio ? capitalizar(meio).replace(/^Eletronic[oa]$/i, "Eletrônico") : null,
        papel: papel ? capitalizar(papel) : null,
        infraestrutura: texto(pegar(l, col, "infraestrutura")),
        acesso: texto(pegar(l, col, "acesso")),
        responsavel: texto(pegar(l, col, "responsavel")),
        observacoes: texto(pegar(l, col, "observacoes")),
        tratamentos: lista(pegar(l, col, "tratamentos")).map(operacaoLgpd),
        frequencia: texto(pegar(l, col, "frequencia")),
        retencao: texto(pegar(l, col, "retencao")),
        base_retencao: texto(pegar(l, col, "base_retencao")),
        transferencia_interna: texto(pegar(l, col, "transferencia_interna")),
        compartilhamento: texto(pegar(l, col, "compartilhamento")),
        transferencia_internacional: false,
        precisa_consentimento: simNao(pegar(l, col, "precisa_consentimento")),
        quando_coleta: texto(pegar(l, col, "quando_coleta")),
        onde_coleta: texto(pegar(l, col, "onde_coleta")),
        exclusao_possivel: simNao(pegar(l, col, "exclusao_possivel")),
        risco: nivelRisco ?? (sensivel ? "alto" : "medio"),
        ...risco,
        nomes_sistemas: resolver(lista(pegar(l, col, "sistemas")), todosSistemas, naoEncontrados.sistemas),
        nomes_fornecedores: resolver(lista(pegar(l, col, "fornecedores")), todosFornecedores, naoEncontrados.fornecedores),
      };
      lote.processos.push(processo);
      if (codigo) porCodigo.set(codigo, chave);
      if (resumo.amostra.length < 8) resumo.amostra.push({ nome, area, base, risco: nivelRisco });
    }
    break; // só uma aba de mapa
  }

  // ---- Compartilhamentos (aba Transferências)
  for (const aba of abas) {
    const h = acharCabecalho(aba, ["processo", "quem recebe"]);
    if (h < 0) continue;
    const col = mapearColunas(aba.linhas[h], REGRAS_TRANSFERENCIA);
    const linhas = linhasDe(aba, h);
    resumo.abas.push({ nome: aba.nome, tipo: "Uso compartilhado", linhas: linhas.length });
    for (const l of linhas) {
      const destino = texto(pegar(l, col, "destino"));
      const metodo = texto(pegar(l, col, "metodo"));
      if (!destino || /nao compartilha|nao ha compartilhamento/.test(normalizar(destino + " " + metodo))) continue;
      const nomeProc = normalizar(texto(pegar(l, col, "processo")));
      const areaProc = normalizar(texto(pegar(l, col, "area")));
      const codigo = texto(pegar(l, col, "codigo"));
      const doMesmoNome = lote.processos.filter((p) => normalizar(p.nome) === nomeProc);
      const proc =
        doMesmoNome.find((p) => normalizar(p.area) === areaProc && p.codigo === codigo) ??
        doMesmoNome.find((p) => normalizar(p.area) === areaProc) ??
        doMesmoNome[0] ??
        (codigo ? lote.processos.find((p) => p.chave === porCodigo.get(codigo)) : undefined);
      if (!proc && nomeProc && existentes.processos.some((p) => normalizar(p.nome) === nomeProc)) continue; // processo já existia: não duplica

      const tipo = normalizar(texto(pegar(l, col, "tipo")));
      const internacional = simNao(pegar(l, col, "internacional")) === true;
      if (proc && internacional) proc.transferencia_internacional = true;
      const meio = texto(pegar(l, col, "meio"));
      const c: Omit<Compartilhamento, "id" | "processo_id"> & { chave_processo: string | null } = {
        chave_processo: proc?.chave ?? null,
        cliente_id: clienteId,
        origem: texto(pegar(l, col, "origem")),
        destino,
        dados: texto(pegar(l, col, "dados")),
        dados_sensiveis: tipo.includes("sensiv"),
        meio: meio ? capitalizar(meio).replace(/^Eletronic[oa]$/i, "Eletrônico") : null,
        volume: texto(pegar(l, col, "volume")),
        frequencia: texto(pegar(l, col, "frequencia")),
        metodo,
        internacional,
        observacoes: texto(pegar(l, col, "observacoes")),
        ...analiseRisco(l, col),
      };
      lote.compartilhamentos.push(c);
      if (!proc) resumo.avisos.push(`Uso compartilhado com “${destino}” não foi ligado a nenhuma operação (processo “${texto(pegar(l, col, "processo")) ?? "—"}” na planilha).`);
    }
    break;
  }

  if (naoEncontrados.sistemas.size)
    resumo.avisos.push(`Sistemas citados nas operações que não estão na aba de sistemas: ${[...naoEncontrados.sistemas].slice(0, 12).join(", ")}.`);
  if (naoEncontrados.fornecedores.size)
    resumo.avisos.push(`Operadores citados nas operações que não estão na aba de fornecedores/operadores: ${[...naoEncontrados.fornecedores].slice(0, 12).join(", ")}.`);
  if (!resumo.abas.some((a) => a.tipo.startsWith("Processos")))
    resumo.avisos.unshift("Não encontrei a aba das operações de tratamento (precisa ter as colunas “Processo” e “Base legal”).");

  resumo.controles.atualizados = lote.controlesExistentes.length;
  resumo.novos = {
    processos: lote.processos.length,
    compartilhamentos: lote.compartilhamentos.length,
    sistemas: lote.sistemas.length,
    fornecedores: lote.fornecedores.length,
  };
  return { lote, resumo };
}
