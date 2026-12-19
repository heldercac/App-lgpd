"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { FileSpreadsheet } from "lucide-react";
import { analisarClassificacao, importarClassificacao, type RespostaClassificacao } from "@/app/(app)/acoes-inventario";

export function ImportadorClassificacao({ clienteId }: { clienteId: string }) {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [usarSugestao, setUsarSugestao] = useState(false);
  const [resposta, setResposta] = useState<RespostaClassificacao | null>(null);
  const [ocupado, iniciar] = useTransition();
  const entrada = useRef<HTMLInputElement>(null);

  const enviar = (acao: typeof analisarClassificacao, sugestao = usarSugestao) => {
    if (!arquivo) return;
    const f = new FormData();
    f.set("cliente_id", clienteId);
    f.set("arquivo", arquivo);
    if (sugestao) f.set("usar_sugestao", "on");
    iniciar(async () => setResposta(await acao(f)));
  };
  const trocar = (f: File | null) => {
    setArquivo(f);
    setResposta(null);
    setUsarSugestao(false);
  };

  const r = resposta?.resumo;
  const total = r ? r.novas + r.alteradas : 0;

  if (resposta?.importado && r) {
    return (
      <div className="painel p-5">
        <h2 className="mb-1 text-[15px] font-semibold">Classificação importada</h2>
        <p className="mb-4 text-[13.5px] text-tinta-2">
          {total} controles atualizados em {r.porSistema.length} sistemas.
          {r.pendentes > 0 && ` ${r.pendentes} linhas sem decisão ficaram como estavam.`}
        </p>
        <div className="flex gap-2">
          <Link href={`/c/${clienteId}/inventario/sistemas`} className="botao">
            Ver sistemas
          </Link>
          <button className="botao-secundario" onClick={() => trocar(null)}>
            Importar outra planilha
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="painel p-5">
        <div className="mb-3 text-[13.5px] font-medium">2. Traga a planilha preenchida</div>
        <label
          className="flex cursor-pointer items-center gap-4 rounded-md border border-dashed border-linha-forte bg-papel px-4 py-5 hover:border-marca"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files[0]) trocar(e.dataTransfer.files[0]);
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
                <span className="text-tinta-3">Até 8 MB.</span>
              </>
            )}
          </span>
          <input
            ref={entrada}
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="sr-only"
            onChange={(e) => trocar(e.target.files?.[0] ?? null)}
          />
        </label>
        <div className="mt-4 flex items-center gap-2">
          <button className="botao" disabled={!arquivo || ocupado} onClick={() => enviar(analisarClassificacao)}>
            {ocupado && !r ? "Lendo planilha…" : "Analisar planilha"}
          </button>
          {resposta?.erro && <span className="text-[13px] text-perigo">{resposta.erro}</span>}
        </div>
      </div>

      {r && (
        <div className="painel">
          <div className="border-b border-linha px-5 py-4">
            <h2 className="text-[15px] font-semibold">O que muda</h2>
            <p className="mt-0.5 text-[13px] text-tinta-2">
              Aba “{r.aba}”, {r.linhas} linhas lidas.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-y-4 px-5 py-4 sm:grid-cols-4">
            {[
              ["Classificações novas", r.novas],
              ["Classificações trocadas", r.alteradas],
              ["Já estavam iguais", r.iguais],
              ["Sem decisão", r.pendentes],
            ].map(([rotulo, n]) => (
              <div key={rotulo} className="border-l border-linha px-4 first:border-l-0 first:pl-0">
                <div className="text-[24px] font-semibold leading-none">{n}</div>
                <div className="mt-1 text-[12.5px] text-tinta-2">{rotulo}</div>
              </div>
            ))}
          </div>

          {r.temSugestao && (
            <label className="flex items-start gap-2 border-t border-linha px-5 py-3 text-[13px]">
              <input
                type="checkbox"
                className="mt-0.5"
                checked={usarSugestao}
                disabled={ocupado}
                onChange={(e) => {
                  setUsarSugestao(e.target.checked);
                  enviar(analisarClassificacao, e.target.checked);
                }}
              />
              <span>
                Usar a coluna Sugestão quando “Sua decisão” estiver em branco
                {usarSugestao && r.porSugestao > 0 && <span className="text-alerta"> · {r.porSugestao} classificações virão da sugestão</span>}
              </span>
            </label>
          )}

          {r.porSistema.length > 0 && (
            <table className="tabela border-t border-linha">
              <thead>
                <tr>
                  <th>Sistema</th>
                  <th className="text-right">Controles atualizados</th>
                </tr>
              </thead>
              <tbody>
                {r.porSistema.map((s) => (
                  <tr key={s.nome}>
                    <td>{s.nome}</td>
                    <td className="text-right font-mono text-tinta-2">{s.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {(r.trocas.length > 0 || r.avisos.length > 0) && (
            <div className="space-y-3 border-t border-linha px-5 py-4 text-[13px]">
              {r.trocas.length > 0 && (
                <div>
                  <h3 className="mb-1 font-medium text-alerta">Classificações já feitas que serão trocadas ({r.trocas.length})</h3>
                  <ul className="list-disc space-y-0.5 pl-5 text-tinta-2">
                    {r.trocas.slice(0, 30).map((t, i) => (
                      <li key={i}>
                        {t.sistema}, {t.codigo}: {t.de} → {t.para}
                      </li>
                    ))}
                    {r.trocas.length > 30 && <li>e mais {r.trocas.length - 30}.</li>}
                  </ul>
                </div>
              )}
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
            </div>
          )}

          <div className="flex items-center gap-2 border-t border-linha px-5 py-4">
            <button className="botao" disabled={ocupado || total === 0} onClick={() => enviar(importarClassificacao)}>
              {ocupado ? "Aguarde…" : `Gravar ${total} classificações`}
            </button>
            <button className="botao-secundario" disabled={ocupado} onClick={() => entrada.current?.click()}>
              Trocar arquivo
            </button>
          </div>
        </div>
      )}
    </>
  );
}
