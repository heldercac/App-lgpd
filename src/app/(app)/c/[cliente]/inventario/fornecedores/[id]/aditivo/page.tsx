import { notFound } from "next/navigation";
import { Imprimir } from "@/componentes/botoes-cliente";
import { Cabecalho } from "@/componentes/ui";
import { clausulasAditivo, clausulasControladoriaConjunta, clausulasUsoCompartilhado } from "@/lib/aditivo";
import { PAPEIS_TERCEIRO, papelDe } from "@/lib/agentes";
import { listarProcessos } from "@/lib/dados";
import { fornecedores } from "@/lib/dados/inventario";
import { carregarCliente } from "../../../../carregar";

export const metadata = { title: "Minuta contratual de proteção de dados" };

const HORAS = [24, 48, 72];

export default async function Aditivo({ params, searchParams }: PageProps<"/c/[cliente]/inventario/fornecedores/[id]/aditivo">) {
  const cliente = await carregarCliente(params);
  const { id } = await params;
  const { horas } = await searchParams;
  const f = await fornecedores.obter(id);
  if (!f || f.cliente_id !== cliente.id) notFound();
  const horasIncidente = HORAS.includes(Number(horas)) ? Number(horas) : 24;

  // Dados tratados: o que está no cadastro ou, na falta, o que vem das operações em que o operador atua
  const processos = (await listarProcessos(cliente.id)).filter((p) => p.fornecedor_ids?.includes(f.id));
  const dadosDasOperacoes = [...new Set(processos.flatMap((p) => p.dados_pessoais))].join(", ");
  const papel = papelDe(f);
  const dados = f.tipos_dados ?? (dadosDasOperacoes || null);
  const parceira = f.razao_social ?? f.nome;
  const comum = { empresa: cliente.razao_social, parceira, contrato: f.contrato, objeto: f.objeto, dados, horasIncidente };
  const clausulas =
    papel === "controlador"
      ? clausulasUsoCompartilhado(comum)
      : papel === "controlador_conjunto"
        ? clausulasControladoriaConjunta(comum)
        : clausulasAditivo({
            controlador: cliente.razao_social,
            controladorCnpj: cliente.cnpj,
            operador: parceira,
            operadorCnpj: f.cnpj,
            contrato: f.contrato,
            objeto: f.objeto,
            dados,
            horasIncidente,
          });
  const titulo =
    papel === "controlador"
      ? "Cláusula de uso compartilhado de dados pessoais"
      : papel === "controlador_conjunto"
        ? "Acordo de controladoria conjunta de dados pessoais"
        : "Aditivo contratual de proteção de dados pessoais";
  const partes: [string, string] =
    papel === "controlador" ? ["EMPRESA", "PARCEIRA"] : papel === "controlador_conjunto" ? ["CONTROLADORA", "CONTROLADORA"] : ["CONTROLADOR", "OPERADOR"];
  const base = `/c/${cliente.id}/inventario/fornecedores/${f.id}`;

  return (
    <>
      <div className="print:hidden">
        <Cabecalho
          titulo={`Minuta: ${PAPEIS_TERCEIRO[papel].instrumento.toLowerCase()}`}
          descricao="Revise com o jurídico e ajuste ao contrato principal antes de enviar."
          voltar={{ href: base, rotulo: f.nome }}
          acoes={<Imprimir />}
        />
        <div className="mb-6 flex items-center gap-2 text-[13px] text-tinta-2">
          Prazo para {papel === "operador" ? "o operador comunicar" : "uma parte avisar a outra sobre"} incidentes:
          {HORAS.map((h) => (
            <a key={h} href={`?horas=${h}`} className={h === horasIncidente ? "font-medium text-marca underline" : "hover:text-tinta"}>
              {h} horas
            </a>
          ))}
        </div>
      </div>

      <article className="painel mx-auto max-w-3xl px-10 py-10 text-[14px] leading-relaxed print:border-0 print:p-0 print:shadow-none">
        <h1 className="mb-1 text-center text-[16px] font-semibold uppercase tracking-[0.03em]">{titulo}</h1>
        <p className="mb-8 text-center text-[13px] text-tinta-3">Minuta para revisão</p>

        <p className="mb-6">
          <strong>{partes[0]}:</strong> {cliente.razao_social}
          {cliente.cnpj ? `, CNPJ ${cliente.cnpj}` : ", CNPJ ____________"}.<br />
          <strong>{partes[1]}:</strong> {parceira}
          {f.cnpj ? `, CNPJ ${f.cnpj}` : ", CNPJ ____________"}.
        </p>

        <ol className="space-y-5">
          {clausulas.map((c, i) => (
            <li key={c.titulo}>
              <h2 className="mb-1.5 font-semibold">
                Cláusula {i + 1}ª – {c.titulo}
              </h2>
              <ol className="space-y-1.5">
                {c.itens.map((t, j) => (
                  <li key={j} className="grid grid-cols-[36px_1fr]">
                    <span className="text-tinta-3">{i + 1}.{j + 1}</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ol>

        <div className="mt-14 grid grid-cols-2 gap-10 text-center text-[13px]">
          {[cliente.razao_social, f.razao_social ?? f.nome].map((n) => (
            <div key={n}>
              <div className="mb-1 border-t border-tinta pt-2">{n}</div>
              <div className="text-tinta-3">Local e data: ____________________</div>
            </div>
          ))}
        </div>
      </article>
    </>
  );
}
