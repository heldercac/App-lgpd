"use client";

import { useActionState, useState } from "react";
import { cadastrar, entrar } from "../sessao";

export function FormulariosAcesso() {
  const [modo, setModo] = useState<"entrar" | "cadastrar">("entrar");
  const [msgEntrar, acaoEntrar, entrando] = useActionState(entrar, null);
  const [msgCadastro, acaoCadastrar, cadastrando] = useActionState(cadastrar, null);

  if (modo === "cadastrar") {
    return (
      <form action={acaoCadastrar} className="space-y-4">
        <label className="block"><span className="legenda">Seu nome</span><input name="nome" required className="campo" /></label>
        <label className="block"><span className="legenda">Nome da consultoria</span><input name="organizacao" required className="campo" /></label>
        <label className="block"><span className="legenda">E-mail</span><input name="email" type="email" required className="campo" /></label>
        <label className="block"><span className="legenda">Senha</span><input name="senha" type="password" minLength={8} required className="campo" /></label>
        {msgCadastro && <p className="text-[13px] text-tinta-2">{msgCadastro}</p>}
        <button className="botao w-full justify-center" disabled={cadastrando}>{cadastrando ? "Criando…" : "Criar conta"}</button>
        <button type="button" onClick={() => setModo("entrar")} className="w-full text-[13px] text-tinta-3 hover:text-tinta">
          Já tenho conta
        </button>
      </form>
    );
  }

  return (
    <form action={acaoEntrar} className="space-y-4">
      <label className="block"><span className="legenda">E-mail</span><input name="email" type="email" required autoFocus className="campo" /></label>
      <label className="block"><span className="legenda">Senha</span><input name="senha" type="password" required className="campo" /></label>
      {msgEntrar && <p className="text-[13px] text-perigo">{msgEntrar}</p>}
      <button className="botao w-full justify-center" disabled={entrando}>{entrando ? "Entrando…" : "Entrar"}</button>
      <button type="button" onClick={() => setModo("cadastrar")} className="w-full text-[13px] text-tinta-3 hover:text-tinta">
        Criar conta para a consultoria
      </button>
    </form>
  );
}
