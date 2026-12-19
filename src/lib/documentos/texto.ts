// Formato de texto dos documentos da biblioteca: um markdown reduzido, fácil de editar à mão
// e de converter para a tela, para impressão e para Word.
//
//   # Título do documento          ## Seção          ### Subseção
//   - item de lista                 parágrafo comum (linhas seguidas viram um parágrafo)
//   **negrito**                     [[campo a preencher]] (destacado até ser substituído)
//   >> assinaturas: Nome A | Nome B (linhas de assinatura lado a lado)

export type Trecho = { texto: string; negrito?: boolean; pendente?: boolean };
export type Bloco =
  | { tipo: "h1" | "h2" | "h3" | "p" | "li"; trechos: Trecho[] }
  | { tipo: "assinaturas"; nomes: string[] };

export function trechos(linha: string): Trecho[] {
  const r: Trecho[] = [];
  for (const parte of linha.split(/(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/g)) {
    if (!parte) continue;
    if (parte.startsWith("**") && parte.endsWith("**")) r.push({ texto: parte.slice(2, -2), negrito: true });
    else if (parte.startsWith("[[") && parte.endsWith("]]")) r.push({ texto: parte.slice(2, -2), pendente: true });
    else r.push({ texto: parte });
  }
  return r;
}

export function lerTexto(conteudo: string): Bloco[] {
  const blocos: Bloco[] = [];
  let paragrafo: string[] = [];
  const fechar = () => {
    if (paragrafo.length) blocos.push({ tipo: "p", trechos: trechos(paragrafo.join(" ")) });
    paragrafo = [];
  };
  for (const bruta of conteudo.replace(/\r\n?/g, "\n").split("\n")) {
    const l = bruta.trim();
    if (!l) {
      fechar();
      continue;
    }
    const m = /^(#{1,3})\s+(.*)$/.exec(l);
    if (m) {
      fechar();
      blocos.push({ tipo: (["h1", "h2", "h3"] as const)[m[1].length - 1], trechos: trechos(m[2]) });
    } else if (/^[-*•]\s+/.test(l)) {
      fechar();
      blocos.push({ tipo: "li", trechos: trechos(l.replace(/^[-*•]\s+/, "")) });
    } else if (/^>>\s*assinaturas?:/i.test(l)) {
      fechar();
      blocos.push({ tipo: "assinaturas", nomes: l.replace(/^>>\s*assinaturas?:/i, "").split("|").map((s) => s.trim()).filter(Boolean) });
    } else paragrafo.push(l);
  }
  fechar();
  return blocos;
}

/** Campos ainda marcados como [[a preencher]]. */
export function pendencias(conteudo: string) {
  return [...new Set([...conteudo.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1].trim()))];
}
