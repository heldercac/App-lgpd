"use client";

import { useActionState } from "react";
import { aceitarConvite } from "./acao";

export function AceitarConvite({ token, email, nome, demo }: { token: string; email: string; nome: string; demo: boolean }) {
  const [msg, acao, enviando] = useActionState(aceitarConvite, null);
  return (
    <form action={acao} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <label className="block">
        <span className="legenda">E-mail</span>
        <input value={email} readOnly className="campo bg-papel text-tinta-2" />
      </label>
      <label className="block">
        <span className="legenda">Seu nome</span>
        <input name="nome" defaultValue={nome} required className="campo" />
      </label>
      {!demo && (
        <label className="block">
          <span className="legenda">Crie uma senha</span>
          <input name="senha" type="password" minLength={8} required className="campo" />
        </label>
      )}
      {msg && <p className="text-[13px] text-tinta-2">{msg}</p>}
      <button className="botao w-full justify-center" disabled={enviando}>
        {enviando ? "Criando acesso…" : "Aceitar convite"}
      </button>
    </form>
  );
}
