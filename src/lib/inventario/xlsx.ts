// Leitor mínimo de .xlsx (Office Open XML): só lê valores das células.
// Evita dependências pesadas; usa apenas o fflate para descompactar.
import { unzipSync, strFromU8 } from "fflate";

export type Celula = string | number | null;
export interface Aba {
  nome: string;
  linhas: Celula[][];
}

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
function decodificar(s: string) {
  return s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e: string) => {
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTIDADES[e] ?? m;
  });
}

/** Junta os pedaços de texto (<t>) de um item de texto rico. */
function textoDe(xml: string) {
  const partes = [...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => m[1]);
  return decodificar(partes.join(""));
}

function colunaParaIndice(ref: string) {
  const letras = ref.replace(/\d+/g, "");
  let n = 0;
  for (const c of letras) n = n * 26 + (c.charCodeAt(0) - 64);
  return n - 1;
}

export function lerXlsx(dados: Uint8Array, limiteLinhas = 5000): Aba[] {
  const arquivos = unzipSync(dados, {
    filter: (f) => f.name.startsWith("xl/") && (f.name.endsWith(".xml") || f.name.endsWith(".rels")) && f.originalSize < 50_000_000,
  });
  const ler = (caminho: string) => (arquivos[caminho] ? strFromU8(arquivos[caminho]) : "");

  const compartilhadas = [...ler("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textoDe(m[1]));

  const rels = new Map<string, string>();
  for (const m of ler("xl/_rels/workbook.xml.rels").matchAll(/<Relationship\b[^>]*>/g)) {
    const id = /Id="([^"]+)"/.exec(m[0])?.[1];
    const alvo = /Target="([^"]+)"/.exec(m[0])?.[1];
    if (id && alvo) rels.set(id, alvo.replace(/^\/?xl\//, "").replace(/^\//, ""));
  }

  const abas: Aba[] = [];
  for (const m of ler("xl/workbook.xml").matchAll(/<sheet\b[^>]*>/g)) {
    const nome = decodificar(/name="([^"]*)"/.exec(m[0])?.[1] ?? "");
    const rid = /r:id="([^"]+)"/.exec(m[0])?.[1];
    const alvo = rid ? rels.get(rid) : undefined;
    if (!alvo) continue;
    const xml = ler("xl/" + alvo);
    const linhas: Celula[][] = [];
    for (const lm of xml.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>/g)) {
      const r = Number(/\br="(\d+)"/.exec(lm[1])?.[1] ?? linhas.length + 1) - 1;
      if (r >= limiteLinhas) break;
      const linha: Celula[] = [];
      for (const cm of lm[2].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const attrs = cm[1];
        const ref = /\br="([A-Z]+\d+)"/.exec(attrs)?.[1];
        const tipo = /\bt="(\w+)"/.exec(attrs)?.[1];
        const corpo = cm[2] ?? "";
        const v = /<v>([\s\S]*?)<\/v>/.exec(corpo)?.[1];
        let valor: Celula = null;
        if (tipo === "s" && v !== undefined) valor = compartilhadas[Number(v)] ?? null;
        else if (tipo === "inlineStr") valor = textoDe(corpo);
        else if (tipo === "str" || tipo === "e") valor = v !== undefined ? decodificar(v) : null;
        else if (tipo === "b") valor = v === "1" ? "SIM" : "NÃO";
        else if (v !== undefined) valor = Number.isNaN(Number(v)) ? decodificar(v) : Number(v);
        if (typeof valor === "string") valor = valor.trim() || null;
        const col = ref ? colunaParaIndice(ref) : linha.length;
        linha[col] = valor;
      }
      linhas[r] = Array.from(linha, (x) => x ?? null);
    }
    abas.push({ nome, linhas: Array.from(linhas, (x) => x ?? []) });
  }
  return abas;
}
