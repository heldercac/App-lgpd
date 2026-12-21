"use client";

import { Check, Copy, Printer } from "lucide-react";
import { useState } from "react";

export function CopiarLink({ caminho, rotulo = "Copiar link para o cliente" }: { caminho: string; rotulo?: string }) {
  const [copiado, setCopiado] = useState(false);
  async function copiar() {
    await navigator.clipboard.writeText(window.location.origin + caminho);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }
  return (
    <button type="button" onClick={copiar} className="botao-secundario">
      {copiado ? <Check size={14} /> : <Copy size={14} />}
      {copiado ? "Link copiado" : rotulo}
    </button>
  );
}

export function Imprimir() {
  return (
    <button type="button" onClick={() => window.print()} className="botao-secundario">
      <Printer size={14} /> Imprimir / PDF
    </button>
  );
}
