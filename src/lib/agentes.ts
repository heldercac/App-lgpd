// Papel de cada terceiro que recebe dados pessoais do cliente: operador (trata em nome do cliente)
// ou outro controlador (decide por conta própria). O papel muda o instrumento contratual e a
// forma de informar o titular. Base: LGPD, arts. 5º, VI, VII e XVI, 39 e 42, e o guia orientativo
// da ANPD sobre agentes de tratamento.
import type { Fornecedor } from "./tipos";

export type Papel = "operador" | "controlador" | "controlador_conjunto";

export const PAPEIS_TERCEIRO: Record<
  Papel,
  { rotulo: string; artigo: string; resumo: string; instrumento: string; instrumentoBase: string; tom: "neutro" | "info" | "marca" }
> = {
  operador: {
    rotulo: "Operador",
    artigo: "art. 5º, VII",
    resumo: "Trata os dados em nome do cliente, só para o serviço contratado e conforme as instruções dele.",
    instrumento: "Aditivo de proteção de dados",
    instrumentoBase: "arts. 39 e 42",
    tom: "neutro",
  },
  controlador: {
    rotulo: "Controlador",
    artigo: "art. 5º, VI",
    resumo: "Recebe os dados e decide por conta própria para que e como usá-los, por obrigação própria ou finalidade própria. É uso compartilhado de dados.",
    instrumento: "Cláusula de uso compartilhado",
    instrumentoBase: "arts. 5º, XVI, 7º, § 5º, e 9º, V",
    tom: "info",
  },
  controlador_conjunto: {
    rotulo: "Controlador conjunto",
    artigo: "art. 42, § 1º, II",
    resumo: "Decide junto com o cliente as finalidades e os meios do tratamento. Os dois respondem solidariamente.",
    instrumento: "Acordo de controladoria conjunta",
    instrumentoBase: "art. 42, § 1º, II, e guia da ANPD",
    tom: "marca",
  },
};

export const papelDe = (f: Pick<Fornecedor, "papel">): Papel => f.papel ?? "operador";
export const ehOperador = (f: Pick<Fornecedor, "papel">) => papelDe(f) === "operador";
export const lerPapel = (v: string): Papel => (v === "controlador" || v === "controlador_conjunto" ? v : "operador");

/** Perguntas para enquadrar o terceiro (resumo próprio dos critérios do guia da ANPD). */
export const PERGUNTAS_PAPEL = [
  { pergunta: "Quem decide para que os dados são usados?", operador: "O cliente", controlador: "O terceiro, ou os dois juntos" },
  { pergunta: "O terceiro usa os dados para objetivos próprios (cobrança dele, cumprir lei dele, ofertar produtos)?", operador: "Não", controlador: "Sim" },
  { pergunta: "O terceiro decide quais dados coletar, por quanto tempo guardar ou com quem compartilhar?", operador: "Não, segue instruções", controlador: "Sim" },
  { pergunta: "A relação é só de prestação de serviço sobre os dados do cliente?", operador: "Sim", controlador: "Não: o terceiro tem relação própria com o titular" },
];

/** Exemplos comuns, para orientar o consultor. */
export const EXEMPLOS_PAPEL: Record<Papel, string> = {
  operador: "Contabilidade que processa a folha, nuvem, software de RH, empresa de cobrança contratada, gráfica de crachás.",
  controlador: "Banco da folha de pagamento, operadora de plano de saúde, seguradora, órgãos públicos (Receita, INSS, eSocial), empresa que compra a carteira de clientes.",
  controlador_conjunto: "Programa de fidelidade feito em parceria, evento ou pesquisa organizado e decidido em conjunto com outra empresa.",
};

const normalizar = (s: string | null | undefined) => (s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Registros de uso compartilhado cujo destino parece ser este terceiro. */
export function compartilhamentosCom<T extends { destino: string }>(f: Pick<Fornecedor, "nome" | "razao_social">, lista: T[]) {
  const nomes = [f.nome, f.razao_social].map(normalizar).filter((n) => n.length >= 3);
  return lista.filter((c) => {
    const d = normalizar(c.destino);
    return nomes.some((n) => d.includes(n) || n.includes(d));
  });
}
