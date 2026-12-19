"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

type Estado = { erro?: string } | null;

type Rotulos = { concluir: string; salvar: string };

function Botoes({ podeConcluir, concluida, rotulos, campo }: { podeConcluir: boolean; concluida: boolean; rotulos?: Rotulos; campo: string }) {
  const { pending } = useFormStatus();
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-linha pt-4">
      {!concluida && (
        <button name={campo} value="1" className="botao" disabled={pending || !podeConcluir}>
          {pending ? "Salvando…" : (rotulos?.concluir ?? "Salvar e concluir fase")}
        </button>
      )}
      <button name={campo} value="0" className={concluida ? "botao" : "botao-secundario"} disabled={pending}>
        {rotulos?.salvar ?? (concluida ? "Salvar alterações" : "Salvar rascunho")}
      </button>
    </div>
  );
}

/** Formulário com dois botões: salvar ou salvar e concluir (fase, emissão). */
export function FormularioFase({
  acao,
  podeConcluir,
  concluida,
  rotulos,
  campo = "concluir",
  children,
}: {
  acao: (estado: Estado, form: FormData) => Promise<Estado>;
  podeConcluir: boolean;
  concluida: boolean;
  rotulos?: Rotulos;
  campo?: string;
  children: ReactNode;
}) {
  const [estado, enviar] = useActionState(acao, null);
  return (
    <form action={enviar} className="space-y-5">
      {children}
      {estado?.erro && (
        <p className="rounded-campo border border-perigo/20 bg-perigo-fundo px-3 py-2 text-[13px] text-perigo">{estado.erro}</p>
      )}
      <Botoes podeConcluir={podeConcluir} concluida={concluida} rotulos={rotulos} campo={campo} />
    </form>
  );
}
