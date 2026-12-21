import { lerRegistro, navegadorResumido, origemDoSite } from "@/lib/cookies";
import { registrarConsentimento, sitePorChave } from "@/lib/dados/cookies";

// Recebe a escolha do visitante, enviada pelo banner (sendBeacon, texto JSON). Guarda um identificador
// aleatório do navegador, a versão do banner, as categorias, a página e o navegador resumido. Não guarda IP.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function POST(req: Request, ctx: RouteContext<"/cookies/[chave]/registro">) {
  const { chave } = await ctx.params;
  const texto = await req.text();
  if (texto.length > 4000) return new Response(null, { status: 413, headers: CORS });
  const site = await sitePorChave(chave);
  if (!site) return new Response(null, { status: 404, headers: CORS });
  // só aceita escolhas vindas do domínio cadastrado (o navegador sempre envia Origin nesses pedidos)
  if (!origemDoSite(req.headers.get("origin"), site.dominio)) return new Response(null, { status: 403, headers: CORS });
  let corpo: unknown;
  try {
    corpo = JSON.parse(texto);
  } catch {
    return new Response(null, { status: 400, headers: CORS });
  }
  const r = lerRegistro(corpo, site.versao);
  if (!r) return new Response(null, { status: 400, headers: CORS });
  try {
    await registrarConsentimento(chave, { ...r, navegador: navegadorResumido(req.headers.get("user-agent")) });
  } catch {
    return new Response(null, { status: 500, headers: CORS });
  }
  return new Response(null, { status: 204, headers: CORS });
}
