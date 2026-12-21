import { configBanner, scriptBanner } from "@/lib/cookies-script";
import { sitePorChave } from "@/lib/dados/cookies";
import { origemDe } from "../../origem";

export async function GET(req: Request, ctx: RouteContext<"/cookies/[chave]/banner.js">) {
  const { chave } = await ctx.params;
  const site = await sitePorChave(chave);
  const cabecalhos = {
    "Content-Type": "application/javascript; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "public, max-age=300",
    "X-Content-Type-Options": "nosniff",
  };
  if (!site) return new Response("/* banner de cookies: chave não encontrada ou desligada */", { status: 404, headers: cabecalhos });
  const previa = new URL(req.url).searchParams.get("previa") === "1";
  return new Response(scriptBanner(configBanner(site, origemDe(req.headers), previa)), {
    headers: previa ? { ...cabecalhos, "Cache-Control": "no-store" } : cabecalhos,
  });
}
