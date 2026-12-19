import { notFound } from "next/navigation";
import { Questionario } from "@/componentes/questionario";
import { avaliacaoPorToken } from "@/lib/dados";
import { obterModelo } from "@/lib/questionarios/modelos";
import { responderPublico } from "./acao";

export const dynamic = "force-dynamic";
export const metadata = { title: "Questionário", robots: { index: false } };

export default async function QuestionarioPublico({ params }: PageProps<"/q/[token]">) {
  const { token } = await params;
  const avaliacao = await avaliacaoPorToken(token);
  const modelo = avaliacao && obterModelo(avaliacao.modelo);
  if (!avaliacao || !modelo) notFound();

  return (
    <div className="min-h-screen">
      <header className="border-b border-linha bg-superficie">
        <div className="mx-auto max-w-5xl px-6 py-5">
          <div className="text-[13px] text-tinta-3">{modelo.deOperador ? `Solicitado por ${avaliacao.cliente}` : avaliacao.cliente}</div>
          <div className="text-[18px] font-semibold">{avaliacao.titulo}</div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">
        {avaliacao.situacao !== "aberta" ? (
          <div className="painel p-5 text-[14px] text-tinta-2">Este questionário já foi respondido e enviado. Obrigado.</div>
        ) : (
          <>
            <p className="mb-8 max-w-2xl text-[14px] leading-relaxed text-tinta-2">
              {modelo.orientacao ? (
                <>{avaliacao.respondente_nome ? `${avaliacao.respondente_nome}: ` : ""}{modelo.orientacao} Você pode salvar e terminar depois por este mesmo link.</>
              ) : (
                <>
                  {avaliacao.respondente_nome ? `${avaliacao.respondente_nome}, responda` : "Responda"} com base na situação atual da
                  empresa, não no que está planejado. Use <strong className="font-medium text-tinta">Em parte</strong> quando a prática
                  existe mas não está formalizada ou não cobre todas as áreas. Você pode salvar e terminar depois por este mesmo link.
                </>
              )}
            </p>
            <Questionario modelo={modelo} respostasIniciais={avaliacao.respostas} acao={responderPublico} campos={{ token }} textoEnviar="Enviar respostas" />
          </>
        )}
      </main>
    </div>
  );
}
