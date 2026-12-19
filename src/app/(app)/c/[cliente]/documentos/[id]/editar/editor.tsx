"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { salvarDocumento } from "@/app/(app)/acoes-documentos";
import { TextoDocumento } from "@/componentes/documento";
import type { Documento } from "@/lib/tipos";

function Salvar() {
  const { pending } = useFormStatus();
  return (
    <button className="botao" disabled={pending}>
      {pending ? "Salvando…" : "Salvar"}
    </button>
  );
}

export function EditorDocumento({ doc, voltar }: { doc: Documento; voltar: string }) {
  const [estado, enviar] = useActionState(salvarDocumento, null);
  const [texto, setTexto] = useState(doc.conteudo);
  const alterado = texto !== doc.conteudo;

  return (
    <form action={enviar} className="space-y-4">
      <input type="hidden" name="cliente_id" value={doc.cliente_id} />
      <input type="hidden" name="id" value={doc.id} />
      <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
        <label className="block">
          <span className="legenda">Título</span>
          <input name="titulo" className="campo" defaultValue={doc.titulo} required />
        </label>
        <label className="block">
          <span className="legenda">Código</span>
          <input name="codigo" className="campo" defaultValue={doc.codigo ?? ""} />
        </label>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <label className="block">
          <span className="legenda">Texto</span>
          <textarea
            name="conteudo"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            spellCheck
            className="campo h-[70vh] min-h-[420px] resize-y font-mono text-[12.5px] leading-relaxed"
          />
          <span className="ajuda">
            # título · ## seção · ### subseção · - item · **negrito** · [[a preencher]] · &gt;&gt; assinaturas: Empresa | Colaborador
          </span>
        </label>
        <div>
          <span className="legenda">Como fica</span>
          <div className="painel h-[70vh] min-h-[420px] overflow-y-auto px-8 py-8">
            <TextoDocumento conteudo={texto} />
          </div>
        </div>
      </div>

      {doc.situacao === "aprovado" && alterado && (
        <p className="text-[13px] text-alerta">Ao salvar, o documento volta para rascunho como versão {doc.versao + 1}. A versão {doc.versao} continua no histórico.</p>
      )}
      <div className="flex items-center gap-3 border-t border-linha pt-4">
        <Salvar />
        <a href={voltar} className="botao-secundario">
          Voltar
        </a>
        {estado?.erro && <span className="text-[13px] text-perigo">{estado.erro}</span>}
        {estado?.aviso && <span className="text-[13px] text-ok">{estado.aviso}</span>}
      </div>
    </form>
  );
}
