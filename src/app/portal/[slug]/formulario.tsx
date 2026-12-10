"use client";

import { useActionState } from "react";
import { TIPOS_SOLICITACAO } from "@/lib/lgpd";
import { enviarPedido } from "./acao";

export function FormularioPortal({ slug }: { slug: string }) {
  const [estado, enviar, enviando] = useActionState(enviarPedido, null);

  if (estado?.protocolo) {
    return (
      <div className="rounded-md border border-ok/25 bg-ok-fundo p-5">
        <p className="font-medium text-ok">Pedido registrado.</p>
        <p className="mt-2 text-[14px] text-tinta-2">
          Seu protocolo é <strong className="font-mono text-tinta">{estado.protocolo}</strong>. Guarde este número. A resposta será enviada
          para o e-mail informado em até 15 dias.
        </p>
      </div>
    );
  }

  return (
    <form action={enviar} className="space-y-4">
      <input type="hidden" name="slug" value={slug} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="legenda">Nome completo</span><input name="nome" required className="campo" /></label>
        <label className="block"><span className="legenda">E-mail</span><input name="email" type="email" required className="campo" /></label>
      </div>
      <label className="block">
        <span className="legenda">O que você deseja?</span>
        <select name="tipo" className="campo">
          {TIPOS_SOLICITACAO.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="legenda">Detalhes (opcional)</span>
        <textarea name="descricao" rows={4} className="campo" placeholder="Conte o que precisa. Não envie documentos ou senhas por aqui." />
      </label>
      <label className="flex items-start gap-2 text-[13px] text-tinta-2">
        <input type="checkbox" name="ciente" className="mt-0.5 accent-marca" />
        Declaro que sou o titular dos dados ou seu representante legal. A empresa poderá pedir confirmação da identidade antes de responder.
      </label>
      {estado?.erro && <p className="text-[13px] text-perigo">{estado.erro}</p>}
      <button className="botao" disabled={enviando}>{enviando ? "Enviando…" : "Enviar pedido"}</button>
    </form>
  );
}
