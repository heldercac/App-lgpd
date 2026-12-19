"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { FileSpreadsheet } from "lucide-react";
import { analisarPlanilha, importarPlanilha, type RespostaImportacao } from "@/app/(app)/acoes-inventario";
import { rotuloBaseLegal } from "@/lib/lgpd";

const ROTULO_RISCO = { baixo: "Baixo", medio: "Médio", alto: "Alto" } as Record<string, string>;

export function Importador({ clienteId }: { clienteId: string }) {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [resposta, setResposta] = useState<RespostaImportacao | null>(null);
  const [ocupado, iniciar] = useTransition();
  const entrada = useRef<HTMLInputElement>(null);

  const enviar = (acao: typeof analisarPlanilha) => {
    if (!arquivo) return;
    const f = new FormData();
    f.set("cliente_id", clienteId);
    f.set("arquivo", arquivo);
    iniciar(async () => setResposta(await acao(f)));
  };

  const r = resposta?.resumo;
  const total = r ? r.novos.processos + r.novos.compartilhamentos + r.novos.sistemas + r.novos.fornecedores + r.controles.atualizados : 0;

  if (resposta?.importado && r) {
    return (
      <div className="painel p-5">
        <h2 className="mb-1 text-[15px] font-semibold">Importação concluída</h2>
        <p className="mb-4 text-[13.5px] text-tinta-2">
          Entraram {r.novos.processos} operações de tratamento, {r.novos.compartilhamentos} usos compartilhados, {r.novos.sistemas} sistemas e{" "}
          {r.novos.fornecedores} operadores.
          {r.controles.descricoes > 0 && ` Medidas de segurança: ${r.controles.descricoes} avaliações de controles.`}
          {r.avisos.length > 0 && " Revise os itens apontados nos avisos."}
        </p>
        <div className="flex gap-2">
          <Link href={`/c/${clienteId}/inventario`} className="botao">
            Ver registro das operações
          </Link>
          <button
            className="botao-secundario"
            onClick={() => {
              setResposta(null);
              setArquivo(null);
            }}
          >
            Importar outra planilha
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="painel p-5">
        <label
          className="flex cursor-pointer items-center gap-4 rounded-md border border-dashed border-linha-forte bg-papel px-4 py-5 hover:border-marca"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) {
              setArquivo(f);
              setResposta(null);
            }
          }}
        >
          <FileSpreadsheet size={28} className="shrink-0 text-marca" strokeWidth={1.5} />
          <span className="min-w-0 text-[13.5px]">
            {arquivo ? (
              <>
                <span className="block truncate font-medium">{arquivo.name}</span>
                <span className="text-tinta-3">{(arquivo.size / 1024).toFixed(0)} KB · clique para trocar</span>
              </>
            ) : (
              <>
                <span className="block font-medium">Escolha ou arraste a planilha .xlsx</span>
                <span className="text-tinta-3">Até 8 MB. Nada é gravado antes de você conferir.</span>
              </>
            )}
          </span>
          <input
            ref={entrada}
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="sr-only"
            onChange={(e) => {
              setArquivo(e.target.files?.[0] ?? null);
              setResposta(null);
            }}
          />
        </label>
        <div className="mt-4 flex items-center gap-2">
          <button className="botao" disabled={!arquivo || ocupado} onClick={() => enviar(analisarPlanilha)}>
            {ocupado && !r ? "Lendo planilha…" : "Analisar planilha"}
          </button>
          {resposta?.erro && <span className="text-[13px] text-perigo">{resposta.erro}</span>}
        </div>
      </div>

      {r && (
        <div className="painel">
          <div className="border-b border-linha px-5 py-4">
            <h2 className="text-[15px] font-semibold">O que será importado</h2>
            <p className="mt-0.5 text-[13px] text-tinta-2">
              Abas reconhecidas: {r.abas.map((a) => `${a.nome} (${a.tipo.toLowerCase()})`).join(", ") || "nenhuma"}.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-y-4 px-5 py-4 sm:grid-cols-4">
            {[
              ["Operações de tratamento", r.novos.processos],
              ["Uso compartilhado", r.novos.compartilhamentos],
              ["Sistemas", r.novos.sistemas],
              ["Operadores", r.novos.fornecedores],
            ].map(([rotulo, n]) => (
              <div key={rotulo} className="border-l border-linha px-4 first:border-l-0 first:pl-0">
                <div className="text-[24px] font-semibold leading-none">{n}</div>
                <div className="mt-1 text-[12.5px] text-tinta-2">{rotulo}</div>
              </div>
            ))}
          </div>

          {r.controles.descricoes > 0 && (
            <p className="border-t border-linha px-5 py-3 text-[13px] text-tinta-2">
              Medidas de segurança (art. 46): {r.controles.descricoes} avaliações de controles em {r.controles.sistemas} sistemas
              {r.controles.atualizados > 0 && `, sendo ${r.controles.atualizados} sistemas já cadastrados que recebem as avaliações que faltavam`}.
              {r.controles.aClassificar > 0 && (
                <> {r.controles.aClassificar} trazem só a descrição e ficam <span className="text-alerta">a classificar</span> (atende, em parte ou não atende).</>
              )}
            </p>
          )}

          {r.amostra.length > 0 && (
            <table className="tabela border-t border-linha">
              <thead>
                <tr>
                  <th>Primeiras operações</th>
                  <th>Área</th>
                  <th>Base legal</th>
                  <th>Risco</th>
                </tr>
              </thead>
              <tbody>
                {r.amostra.map((p, i) => (
                  <tr key={i}>
                    <td>{p.nome}</td>
                    <td className="text-tinta-2">{p.area}</td>
                    <td className={p.base ? "text-tinta-2" : "text-perigo"}>{p.base ? rotuloBaseLegal(p.base) : "Não reconhecida"}</td>
                    <td className="text-tinta-2">{p.risco ? ROTULO_RISCO[p.risco] : "Sem análise"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {(r.avisos.length > 0 || r.ignorados.length > 0) && (
            <div className="space-y-3 border-t border-linha px-5 py-4 text-[13px]">
              {r.avisos.length > 0 && (
                <div>
                  <h3 className="mb-1 font-medium text-alerta">Avisos ({r.avisos.length})</h3>
                  <ul className="list-disc space-y-0.5 pl-5 text-tinta-2">
                    {r.avisos.slice(0, 30).map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                    {r.avisos.length > 30 && <li>e mais {r.avisos.length - 30}.</li>}
                  </ul>
                </div>
              )}
              {r.ignorados.length > 0 && (
                <details>
                  <summary className="cursor-pointer text-tinta-2">{r.ignorados.length} registros já existiam e serão ignorados</summary>
                  <ul className="mt-1 list-disc pl-5 text-tinta-3">
                    {r.ignorados.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 border-t border-linha px-5 py-4">
            <button className="botao" disabled={ocupado || total === 0} onClick={() => enviar(importarPlanilha)}>
              {ocupado ? "Importando…" : `Importar ${total} registros`}
            </button>
            <button className="botao-secundario" disabled={ocupado} onClick={() => entrada.current?.click()}>
              Trocar arquivo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
