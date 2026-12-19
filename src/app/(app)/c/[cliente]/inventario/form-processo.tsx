import { Formulario } from "@/componentes/formulario";
import { CampoRisco, Marcadores } from "@/componentes/inventario";
import { Campo } from "@/componentes/ui";
import { AREAS, BASES_LEGAIS, BASES_LEGAIS_SENSIVEIS, CATEGORIAS_TITULARES, FREQUENCIAS, MEIOS, PAPEIS, TRATAMENTOS, VOLUMES } from "@/lib/lgpd";
import type { Fornecedor, Processo, Sistema } from "@/lib/tipos";
import { salvarProcesso } from "@/app/(app)/acoes";

const DADOS_COMUNS = ["Nome", "CPF", "RG", "E-mail", "Telefone", "Endereço", "Dados bancários", "Imagem (CFTV)", "Localização"];

function Lista({ id, opcoes }: { id: string; opcoes: string[] }) {
  return (
    <datalist id={id}>
      {opcoes.map((o) => (
        <option key={o} value={o} />
      ))}
    </datalist>
  );
}

function SimNao({ nome, valor }: { nome: string; valor: boolean | null | undefined }) {
  return (
    <select name={nome} defaultValue={valor === true ? "sim" : valor === false ? "nao" : ""} className="campo">
      <option value="">Não avaliado</option>
      <option value="sim">Sim</option>
      <option value="nao">Não</option>
    </select>
  );
}

function Bloco({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 border-t border-linha pt-5 first:border-t-0 first:pt-0">
      <h2 className="text-[13px] font-semibold uppercase tracking-[0.04em] text-tinta-3">{titulo}</h2>
      {children}
    </section>
  );
}

export function FormProcesso({
  clienteId,
  processo,
  sistemas,
  fornecedores,
}: {
  clienteId: string;
  processo?: Processo;
  sistemas: Sistema[];
  fornecedores: Fornecedor[];
}) {
  const p = processo;
  return (
    <Formulario acao={salvarProcesso} rotulo={p ? "Salvar alterações" : "Adicionar ao inventário"} cancelar={`/c/${clienteId}/inventario`}>
      <input type="hidden" name="cliente_id" value={clienteId} />
      {p && <input type="hidden" name="id" value={p.id} />}

      <Bloco titulo="Identificação">
        <div className="grid gap-4 sm:grid-cols-[110px_2fr_1fr]">
          <Campo rotulo="ID">
            <input name="codigo" defaultValue={p?.codigo ?? ""} className="campo font-mono" placeholder="RH-01" />
          </Campo>
          <Campo rotulo="Processo ou atividade">
            <input name="nome" defaultValue={p?.nome} required className="campo" placeholder="Ex.: Folha de pagamento" />
          </Campo>
          <Campo rotulo="Área">
            <input name="area" list="areas" defaultValue={p?.area} required className="campo" />
            <Lista id="areas" opcoes={AREAS} />
          </Campo>
        </div>
        <Campo rotulo="Descrição do processo">
          <textarea name="descricao" defaultValue={p?.descricao ?? ""} rows={2} className="campo" />
        </Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Propósito" ajuda="Por que o processo existe para o negócio.">
            <input name="proposito" defaultValue={p?.proposito ?? ""} className="campo" />
          </Campo>
          <Campo rotulo="Responsável pelo processo">
            <input name="responsavel" defaultValue={p?.responsavel ?? ""} className="campo" />
          </Campo>
        </div>
      </Bloco>

      <Bloco titulo="Dados e titulares">
        <div>
          <span className="legenda">Titulares (natureza do dado)</span>
          <Marcadores nome="categorias_titulares" opcoes={CATEGORIAS_TITULARES} marcados={p?.categorias_titulares ?? []} />
        </div>
        <div>
          <span className="legenda">Dados pessoais tratados</span>
          <Marcadores nome="dados_pessoais" opcoes={DADOS_COMUNS} marcados={p?.dados_pessoais ?? []} />
        </div>
        <label className="flex items-center gap-2 text-[13.5px]">
          <input type="checkbox" name="dados_sensiveis" defaultChecked={p?.dados_sensiveis} className="accent-marca" />
          Envolve dados sensíveis (saúde, biometria, religião etc. — art. 5º, II)
        </label>
        <div className="grid gap-4 sm:grid-cols-4">
          <Campo rotulo="Volume">
            <input name="volume" list="volumes" defaultValue={p?.volume ?? ""} className="campo" />
            <Lista id="volumes" opcoes={VOLUMES} />
          </Campo>
          <Campo rotulo="Meio">
            <input name="meio" list="meios" defaultValue={p?.meio ?? ""} className="campo" />
            <Lista id="meios" opcoes={MEIOS} />
          </Campo>
          <Campo rotulo="Papel">
            <input name="papel" list="papeis" defaultValue={p?.papel ?? ""} className="campo" />
            <Lista id="papeis" opcoes={PAPEIS} />
          </Campo>
          <Campo rotulo="Frequência">
            <input name="frequencia" list="frequencias" defaultValue={p?.frequencia ?? ""} className="campo" />
            <Lista id="frequencias" opcoes={FREQUENCIAS} />
          </Campo>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Onde o dado fica armazenado" ajuda="Infraestrutura de TI, pasta, arquivo físico.">
            <input name="infraestrutura" defaultValue={p?.infraestrutura ?? ""} className="campo" />
          </Campo>
          <Campo rotulo="Quem pode acessar">
            <input name="acesso" defaultValue={p?.acesso ?? ""} className="campo" />
          </Campo>
        </div>
      </Bloco>

      <Bloco titulo="Tratamento e base legal">
        <div>
          <span className="legenda">Tratamento realizado</span>
          <Marcadores nome="tratamentos" opcoes={TRATAMENTOS} marcados={p?.tratamentos ?? []} outros={false} />
        </div>
        <Campo rotulo="Finalidade" ajuda="Para que os dados são usados. Seja específico (art. 6º, I).">
          <textarea name="finalidade" defaultValue={p?.finalidade} required rows={2} className="campo" />
        </Campo>
        <Campo rotulo="Base legal" ajuda="Para dado sensível, use uma hipótese do art. 11.">
          <select name="base_legal" defaultValue={p?.base_legal ?? ""} required className="campo">
            <option value="" disabled>
              Selecione…
            </option>
            <optgroup label="Dados pessoais — art. 7º">
              {BASES_LEGAIS.map((b) => (
                <option key={b.valor} value={b.valor}>
                  {b.rotulo} — {b.artigo}
                </option>
              ))}
            </optgroup>
            <optgroup label="Dados sensíveis — art. 11">
              {BASES_LEGAIS_SENSIVEIS.map((b) => (
                <option key={b.valor} value={b.valor}>
                  {b.rotulo} — {b.artigo}
                </option>
              ))}
            </optgroup>
          </select>
        </Campo>
        <Campo rotulo="Detalhamento" ajuda="Em caso de obrigação legal ou regulatória, cite a norma (ex.: CLT art. 41, NR-7).">
          <input name="detalhamento_base" defaultValue={p?.detalhamento_base ?? ""} className="campo" />
        </Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Tempo de retenção">
            <input name="retencao" defaultValue={p?.retencao ?? ""} className="campo" placeholder="Ex.: 5 anos após o desligamento" />
          </Campo>
          <Campo rotulo="Base legal para a retenção">
            <input name="base_retencao" defaultValue={p?.base_retencao ?? ""} className="campo" />
          </Campo>
        </div>
      </Bloco>

      <Bloco titulo="Fluxo do dado">
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Transferência interna" ajuda="Para quais áreas o dado vai.">
            <input name="transferencia_interna" defaultValue={p?.transferencia_interna ?? ""} className="campo" />
          </Campo>
          <Campo rotulo="Transferência externa" ajuda="Detalhe em Compartilhamentos.">
            <input name="compartilhamento" defaultValue={p?.compartilhamento ?? ""} className="campo" />
          </Campo>
        </div>
        <label className="flex items-center gap-2 text-[13.5px]">
          <input type="checkbox" name="transferencia_internacional" defaultChecked={p?.transferencia_internacional} className="accent-marca" />
          Há transferência internacional
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="legenda">Sistemas</span>
            {sistemas.length ? (
              <Marcadores nome="sistema_ids" opcoes={sistemas.map((s) => ({ valor: s.id, rotulo: s.nome }))} marcados={p?.sistema_ids ?? []} outros={false} />
            ) : (
              <p className="ajuda">Nenhum sistema cadastrado ainda.</p>
            )}
          </div>
          <div>
            <span className="legenda">Fornecedores que tratam os dados</span>
            {fornecedores.length ? (
              <Marcadores nome="fornecedor_ids" opcoes={fornecedores.map((s) => ({ valor: s.id, rotulo: s.nome }))} marcados={p?.fornecedor_ids ?? []} outros={false} />
            ) : (
              <p className="ajuda">Nenhum fornecedor cadastrado ainda.</p>
            )}
          </div>
        </div>
      </Bloco>

      <Bloco titulo="Coleta e direitos do titular">
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Quando coleta">
            <input name="quando_coleta" defaultValue={p?.quando_coleta ?? ""} className="campo" placeholder="Ex.: Na admissão" />
          </Campo>
          <Campo rotulo="Onde coleta">
            <input name="onde_coleta" defaultValue={p?.onde_coleta ?? ""} className="campo" placeholder="Ex.: Formulário de admissão" />
          </Campo>
          <Campo rotulo="Precisa de termo de consentimento?">
            <SimNao nome="precisa_consentimento" valor={p?.precisa_consentimento} />
          </Campo>
          <Campo rotulo="Pode ser excluído sob demanda?">
            <SimNao nome="exclusao_possivel" valor={p?.exclusao_possivel} />
          </Campo>
        </div>
        <Campo rotulo="Observações">
          <textarea name="observacoes" defaultValue={p?.observacoes ?? ""} rows={2} className="campo" />
        </Campo>
      </Bloco>

      <CampoRisco valor={p} />
    </Formulario>
  );
}
