"use client";

import { useActionState } from "react";
import { enviarRelato } from "./acao";

export function FormularioRelato({ slug }: { slug: string }) {
  const [estado, enviar, enviando] = useActionState(enviarRelato, null);

  if (estado?.enviado) {
    return (
      <div className="rounded-md border border-ok/25 bg-ok-fundo p-5">
        <p className="font-medium text-ok">Relato recebido.</p>
        <p className="mt-2 text-[14px] text-tinta-2">
          O encarregado vai analisar o que você contou. Se deixou um contato, poderá ser procurado para mais detalhes.
        </p>
      </div>
    );
  }

  return (
    <form action={enviar} className="space-y-4">
      <input type="hidden" name="slug" value={slug} />
      <label className="block">
        <span className="legenda">O que aconteceu, em uma linha</span>
        <input name="titulo" required className="campo" placeholder="Ex.: planilha com dados de clientes enviada para fora da empresa" />
      </label>
      <label className="block">
        <span className="legenda">Detalhes</span>
        <textarea name="descricao" required rows={5} className="campo" placeholder="Quando, onde, como percebeu e quem pode estar envolvido. Não envie senhas nem cópias dos dados." />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="legenda">Seu nome (opcional)</span><input name="nome" className="campo" /></label>
        <label className="block"><span className="legenda">E-mail ou telefone (opcional)</span><input name="contato" className="campo" /></label>
      </div>
      {estado?.erro && <p className="text-[13px] text-perigo">{estado.erro}</p>}
      <button className="botao" disabled={enviando}>{enviando ? "Enviando…" : "Enviar relato"}</button>
    </form>
  );
}
