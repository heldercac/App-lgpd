"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

type Estado = { erro?: string } | null;

function BotaoEnviar({ rotulo }: { rotulo: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="botao" disabled={pending}>
      {pending ? "Salvando…" : rotulo}
    </button>
  );
}

/** Formulário com mensagem de erro e botão que mostra "Salvando…". */
export function Formulario({
  acao,
  rotulo = "Salvar",
  cancelar,
  children,
}: {
  acao: (estado: Estado, form: FormData) => Promise<Estado>;
  rotulo?: string;
  cancelar?: string;
  children: ReactNode;
}) {
  const [estado, enviar] = useActionState(acao, null);
  return (
    <form action={enviar} className="space-y-5">
      {children}
      {estado?.erro && (
        <p className="rounded-campo border border-perigo/20 bg-perigo-fundo px-3 py-2 text-[13px] text-perigo">{estado.erro}</p>
      )}
      <div className="flex items-center gap-2 border-t border-linha pt-4">
        <BotaoEnviar rotulo={rotulo} />
        {cancelar && (
          <a href={cancelar} className="botao-secundario">
            Cancelar
          </a>
        )}
      </div>
    </form>
  );
}
