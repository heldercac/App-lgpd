"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

type Estado = { erro?: string } | null;

function Botoes({ podeConcluir, concluida }: { podeConcluir: boolean; concluida: boolean }) {
  const { pending } = useFormStatus();
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-linha pt-4">
      {!concluida && (
        <button name="concluir" value="1" className="botao" disabled={pending || !podeConcluir}>
          {pending ? "Salvando…" : "Salvar e concluir fase"}
        </button>
      )}
      <button name="concluir" value="0" className={concluida ? "botao" : "botao-secundario"} disabled={pending}>
        {concluida ? "Salvar alterações" : "Salvar rascunho"}
      </button>
    </div>
  );
}

/** Formulário de uma fase: salvar rascunho ou concluir. */
export function FormularioFase({
  acao,
  podeConcluir,
  concluida,
  children,
}: {
  acao: (estado: Estado, form: FormData) => Promise<Estado>;
  podeConcluir: boolean;
  concluida: boolean;
  children: ReactNode;
}) {
  const [estado, enviar] = useActionState(acao, null);
  return (
    <form action={enviar} className="space-y-5">
      {children}
      {estado?.erro && (
        <p className="rounded-campo border border-perigo/20 bg-perigo-fundo px-3 py-2 text-[13px] text-perigo">{estado.erro}</p>
      )}
      <Botoes podeConcluir={podeConcluir} concluida={concluida} />
    </form>
  );
}
