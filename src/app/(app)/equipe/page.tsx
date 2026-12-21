import { Mail } from "lucide-react";
import { CopiarLink } from "@/componentes/botoes-cliente";
import { SelectAutomatico } from "@/componentes/envio-automatico";
import { Formulario } from "@/componentes/formulario";
import { Cabecalho, Campo, Etiqueta, Secao, Vazio } from "@/componentes/ui";
import { listarClientes } from "@/lib/dados";
import { listarConvites, listarMembros } from "@/lib/dados/equipe";
import { DIAS_CONVITE, PAPEIS } from "@/lib/equipe";
import { formatarData } from "@/lib/lgpd";
import type { Papel } from "@/lib/tipos";
import { exigirEquipe } from "../acesso";
import { alterarMembro, convidar, excluirConvite } from "../acoes-equipe";

export const metadata = { title: "Equipe e acessos" };

const ORDEM: Papel[] = ["admin", "analista", "leitura", "cliente"];

export default async function Equipe({ searchParams }: { searchParams: Promise<{ convite?: string }> }) {
  const eu = await exigirEquipe();
  const admin = eu.papel === "admin";
  const [membros, convites, clientes, { convite }] = await Promise.all([listarMembros(), admin ? listarConvites() : [], listarClientes(), searchParams]);
  const nomeCliente = (id: string | null) => {
    const c = clientes.find((x) => x.id === id);
    return c ? (c.nome_fantasia ?? c.razao_social) : "—";
  };
  const agora = new Date().toISOString();
  const pendentes = convites.filter((c) => !c.aceito_em);
  const ordenados = [...membros].sort((a, b) => ORDEM.indexOf(a.papel) - ORDEM.indexOf(b.papel) || a.nome.localeCompare(b.nome));

  return (
    <>
      <Cabecalho
        titulo="Equipe e acessos"
        descricao="Quem entra no sistema e o que pode fazer. Analistas da consultoria veem todos os clientes; pessoas do cliente veem só a própria empresa, sem alterar dados."
      />

      <Secao titulo="Perfis de acesso">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {ORDEM.map((p) => (
            <div key={p} className="painel p-4">
              <Etiqueta tom={PAPEIS[p].tom}>{PAPEIS[p].rotulo}</Etiqueta>
              <p className="mt-2 text-[13px] text-tinta-2">{PAPEIS[p].descricao}</p>
            </div>
          ))}
        </div>
      </Secao>

      <Secao titulo={`Pessoas com acesso (${membros.filter((m) => m.ativo).length} ativas)`}>
        <div className="painel overflow-hidden">
          <table className="tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Perfil</th>
                <th>Empresa</th>
                <th>Situação</th>
                <th>Desde</th>
              </tr>
            </thead>
            <tbody>
              {ordenados.map((m) => (
                <tr key={m.id} className={m.ativo ? "" : "opacity-60"}>
                  <td>
                    <div className="font-medium">
                      {m.nome}
                      {m.id === eu.id && <span className="ml-1.5 text-[12px] font-normal text-tinta-3">(você)</span>}
                    </div>
                    <div className="text-[12px] text-tinta-3">{m.email}</div>
                  </td>
                  <td>
                    {admin && m.id !== eu.id ? (
                      <form action={alterarMembro}>
                        <input type="hidden" name="id" value={m.id} />
                        <SelectAutomatico name="papel" defaultValue={m.papel} className="campo !w-auto !py-1">
                          {ORDEM.filter((p) => p !== "cliente" || m.papel === "cliente").map((p) => (
                            <option key={p} value={p}>
                              {PAPEIS[p].rotulo}
                            </option>
                          ))}
                        </SelectAutomatico>
                      </form>
                    ) : (
                      <Etiqueta tom={PAPEIS[m.papel].tom}>{PAPEIS[m.papel].rotulo}</Etiqueta>
                    )}
                  </td>
                  <td className="text-tinta-2">
                    {m.papel !== "cliente" ? (
                      <span className="text-tinta-3">Todos os clientes</span>
                    ) : admin ? (
                      <form action={alterarMembro}>
                        <input type="hidden" name="id" value={m.id} />
                        <SelectAutomatico name="cliente_id" defaultValue={m.cliente_id ?? ""} className="campo !w-auto !py-1">
                          {clientes.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.nome_fantasia ?? c.razao_social}
                            </option>
                          ))}
                        </SelectAutomatico>
                      </form>
                    ) : (
                      nomeCliente(m.cliente_id)
                    )}
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Etiqueta tom={m.ativo ? "ok" : "neutro"}>{m.ativo ? "Ativo" : "Desativado"}</Etiqueta>
                      {admin && m.id !== eu.id && (
                        <form action={alterarMembro}>
                          <input type="hidden" name="id" value={m.id} />
                          <input type="hidden" name="ativo" value={m.ativo ? "nao" : "sim"} />
                          <button className="text-[12.5px] text-tinta-3 underline-offset-2 hover:text-tinta hover:underline">{m.ativo ? "Desativar" : "Reativar"}</button>
                        </form>
                      )}
                    </div>
                  </td>
                  <td className="text-tinta-2">{formatarData(m.criado_em)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {admin && (
          <p className="mt-2 text-[12.5px] text-tinta-3">
            Para tirar o acesso de alguém, desative a pessoa: o histórico de alterações continua mostrando o que ela fez. Para mudar um analista para Cliente, convide-o de novo com o perfil Cliente e a empresa certa.
          </p>
        )}
      </Secao>

      {admin && (
        <>
          <Secao titulo={`Convites pendentes (${pendentes.length})`}>
            {convite === "criado" && (
              <p className="mb-3 rounded-campo border border-ok/20 bg-ok-fundo px-3 py-2 text-[13px] text-ok">
                Convite criado. Copie o link abaixo e envie para a pessoa. Ele vale por {DIAS_CONVITE} dias e só funciona com o e-mail convidado.
              </p>
            )}
            <div className="painel overflow-hidden">
              {pendentes.length === 0 ? (
                <Vazio>Nenhum convite pendente.</Vazio>
              ) : (
                <table className="tabela">
                  <thead>
                    <tr>
                      <th>Convidado</th>
                      <th>Perfil</th>
                      <th>Validade</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {pendentes.map((c) => {
                      const vencido = c.expira_em < agora;
                      const assunto = encodeURIComponent("Convite para o sistema de gestão LGPD");
                      return (
                        <tr key={c.id}>
                          <td>
                            <div className="font-medium">{c.nome ?? c.email}</div>
                            {c.nome && <div className="text-[12px] text-tinta-3">{c.email}</div>}
                          </td>
                          <td>
                            <Etiqueta tom={PAPEIS[c.papel].tom}>{PAPEIS[c.papel].rotulo}</Etiqueta>
                            {c.papel === "cliente" && <div className="mt-1 text-[12px] text-tinta-3">{nomeCliente(c.cliente_id)}</div>}
                          </td>
                          <td className={vencido ? "text-perigo" : "text-tinta-2"}>{vencido ? `Venceu em ${formatarData(c.expira_em)}` : `Até ${formatarData(c.expira_em)}`}</td>
                          <td>
                            <div className="flex flex-wrap items-center justify-end gap-2">
                              {!vencido && <CopiarLink caminho={`/convite/${c.token}`} rotulo="Copiar link do convite" />}
                              {!vencido && (
                                <a className="botao-secundario" href={`mailto:${c.email}?subject=${assunto}`}>
                                  <Mail size={14} /> E-mail
                                </a>
                              )}
                              <form action={excluirConvite}>
                                <input type="hidden" name="id" value={c.id} />
                                <button className="text-[12.5px] text-perigo hover:underline">Cancelar</button>
                              </form>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </Secao>

          <Secao titulo="Convidar pessoa">
            <div className="painel max-w-2xl p-5">
              <Formulario acao={convidar} rotulo="Criar convite">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo rotulo="E-mail">
                    <input name="email" type="email" required className="campo" />
                  </Campo>
                  <Campo rotulo="Nome (opcional)">
                    <input name="nome" className="campo" />
                  </Campo>
                  <Campo rotulo="Perfil de acesso">
                    <select name="papel" defaultValue="analista" className="campo">
                      {ORDEM.map((p) => (
                        <option key={p} value={p}>
                          {PAPEIS[p].rotulo}
                        </option>
                      ))}
                    </select>
                  </Campo>
                  <Campo rotulo="Empresa" ajuda="Só para o perfil Cliente. Nos demais perfis, a pessoa vê todos os clientes.">
                    <select name="cliente_id" defaultValue="" className="campo">
                      <option value="">—</option>
                      {clientes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nome_fantasia ?? c.razao_social}
                        </option>
                      ))}
                    </select>
                  </Campo>
                </div>
              </Formulario>
            </div>
          </Secao>
        </>
      )}
    </>
  );
}
