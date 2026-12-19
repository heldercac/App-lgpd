import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Imprimir } from "@/componentes/botoes-cliente";
import { Cabecalho } from "@/componentes/ui";
import { CATEGORIAS_INCIDENTE, CRITERIOS_RELEVANCIA, prazoComunicacao, resposta } from "@/lib/ocorrencias";
import { diasAte, formatarData, somarDiasUteis } from "@/lib/lgpd";
import { carregarOcorrencia } from "../../dados";

export const metadata = { title: "Minutas de comunicação do incidente" };

/** Trecho a completar, destacado na tela e na impressão. */
const Falta = ({ children }: { children: ReactNode }) => (
  <span className="rounded-[2px] bg-alerta-fundo px-1 text-alerta">[{children}]</span>
);

function Item({ n, titulo, children }: { n: string; titulo: string; children: ReactNode }) {
  return (
    <div className="mb-3 break-inside-avoid">
      <div className="font-semibold">{n} {titulo}</div>
      <div className="whitespace-pre-line">{children}</div>
    </div>
  );
}

export default async function Comunicacoes({ params }: PageProps<"/c/[cliente]/incidentes/[id]/comunicacoes">) {
  const { cliente, o } = await carregarOcorrencia(params);
  if (o.tipo !== "incidente") notFound();
  const aqui = `/c/${cliente.id}/incidentes/${o.id}`;
  const txt = (fase: number, campo: string) => {
    const v = resposta(o, fase, campo);
    return typeof v === "string" && v.trim() ? v.trim() : null;
  };
  const ou = (v: string | null | undefined, falta: string) => (v ? v : <Falta>{falta}</Falta>);
  const criterios = ((resposta(o, 2, "criterios") as string[] | undefined) ?? [])
    .map((c) => CRITERIOS_RELEVANCIA.find((x) => x.valor === c)?.rotulo.toLowerCase())
    .filter(Boolean);
  const categoria = CATEGORIAS_INCIDENTE.find((c) => c.valor === (resposta(o, 2, "categoria") as string))?.rotulo;
  const limite = prazoComunicacao(o) ?? somarDiasUteis(new Date(o.detectado_em), 3);
  const atrasou = diasAte(limite) < 0 || (o.comunicado_anpd_em && new Date(o.comunicado_anpd_em) > limite);
  const medidas = [txt(3, "acoes_contencao"), txt(4, "acoes_recuperacao")].filter(Boolean).join("\n");
  const encarregado = cliente.encarregado_nome
    ? `${cliente.encarregado_nome}${cliente.encarregado_email ? `, ${cliente.encarregado_email}` : ""}`
    : null;

  return (
    <>
      <div className="print:hidden">
        <Cabecalho
          titulo="Minutas de comunicação"
          descricao="Rascunhos montados com o que foi registrado nas fases. A comunicação à ANPD é feita pelo formulário oficial no site da Autoridade; use a primeira minuta para reunir as informações. Revise os trechos destacados antes de enviar."
          voltar={{ href: aqui, rotulo: o.titulo }}
          acoes={<Imprimir />}
        />
      </div>

      <article className="painel mx-auto mb-8 max-w-4xl px-10 py-10 text-[13.5px] leading-relaxed print:max-w-none print:break-after-page print:border-0 print:p-0 print:shadow-none">
        <h1 className="text-[17px] font-semibold">Comunicação de incidente de segurança à ANPD</h1>
        <p className="mb-6 text-[13px] text-tinta-2">Informações do art. 48, § 1º, da LGPD e do art. 6º da Res. CD/ANPD nº 15/2024</p>

        <Item n="1." titulo="Controlador">
          {cliente.razao_social}
          {cliente.cnpj ? ` · CNPJ ${cliente.cnpj}` : ""}
          {"\n"}Encarregado: {ou(encarregado, "nome e contato do encarregado")}
        </Item>
        <Item n="2." titulo="Descrição do incidente">
          {o.titulo}
          {o.descricao ? `\n${o.descricao}` : ""}
          {categoria ? `\nTipo: ${categoria}.` : ""}
          {"\n"}Data do conhecimento: {formatarData(o.detectado_em)}. Data em que ocorreu: <Falta>data ou período do incidente</Falta>
        </Item>
        <Item n="3." titulo="Natureza e categoria dos dados pessoais afetados">
          {ou(txt(2, "dados") ?? o.dados_afetados, "dados afetados")}
          {criterios.length > 0 && `\nEnvolve: ${criterios.join("; ")}.`}
        </Item>
        <Item n="4." titulo="Titulares envolvidos">
          Quantidade estimada: {ou(o.titulares_afetados != null ? String(o.titulares_afetados) : null, "número de titulares")}
          {"\n"}Quem são: {ou(txt(2, "relacao_titulares"), "categoria dos titulares, se há crianças, adolescentes ou idosos")}
        </Item>
        <Item n="5." titulo="Medidas técnicas e de segurança que protegiam os dados">
          {ou(txt(2, "medidas_protecao"), "criptografia, controle de acesso, outras")}
        </Item>
        <Item n="6." titulo="Riscos relacionados ao incidente e possíveis impactos aos titulares">
          {ou(txt(2, "justificativa"), "riscos e impactos identificados na análise")}
        </Item>
        <Item n="7." titulo="Medidas adotadas ou que serão adotadas para reverter ou mitigar os efeitos">
          {ou(medidas, "medidas de contenção e recuperação")}
        </Item>
        <Item n="8." titulo="Comunicação aos titulares">
          {txt(5, "comunicado_titulares_em")
            ? `Realizada em ${formatarData(txt(5, "comunicado_titulares_em"))}${txt(5, "meio_titulares") ? ` por ${txt(5, "meio_titulares")}` : ""}.`
            : <Falta>data e meio, ou previsão</Falta>}
        </Item>
        {atrasou && (
          <Item n="9." titulo="Motivos da demora">
            {ou(txt(5, "motivo_atraso"), "por que a comunicação passou de 3 dias úteis")}
          </Item>
        )}
        <p className="mt-6 text-[12.5px] text-tinta-3">
          Prazo: {formatarData(limite)} (3 dias úteis do conhecimento). Informações ainda não disponíveis podem ser complementadas em até
          20 dias úteis, com justificativa.
        </p>
      </article>

      <article className="painel mx-auto max-w-4xl px-10 py-10 text-[13.5px] leading-relaxed print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <h1 className="text-[17px] font-semibold">Comunicado aos titulares</h1>
        <p className="mb-6 text-[13px] text-tinta-2">Linguagem simples, de preferência enviado individualmente (Res. CD/ANPD nº 15/2024, art. 9º)</p>

        <p className="mb-3">Prezado(a),</p>
        <p className="mb-3">
          Informamos que, em {formatarData(o.detectado_em)}, tomamos conhecimento de um incidente de segurança que envolveu
          dados pessoais seus: {ou(txt(2, "dados") ?? o.dados_afetados, "quais dados")}.
        </p>
        <p className="mb-3">
          <strong>O que aconteceu.</strong> {o.titulo}.{o.descricao ? ` ${o.descricao}` : ""}
        </p>
        <p className="mb-3">
          <strong>Quais os riscos para você.</strong> {ou(txt(2, "justificativa"), "riscos em linguagem simples")}
        </p>
        <p className="mb-3">
          <strong>O que já fizemos.</strong> {ou(medidas.replace(/\n/g, " "), "medidas adotadas")}
        </p>
        <p className="mb-3">
          <strong>O que você pode fazer.</strong> <Falta>orientações ao titular, por exemplo trocar senhas, desconfiar de contatos pedindo dados, acompanhar extratos</Falta>
        </p>
        {atrasou && (
          <p className="mb-3">
            <strong>Por que este aviso não chegou antes.</strong> {ou(txt(5, "motivo_atraso"), "motivo da demora")}
          </p>
        )}
        <p className="mb-3">
          Em caso de dúvida, fale com o nosso encarregado pelo tratamento de dados pessoais: {ou(encarregado, "nome e contato do encarregado")}.
        </p>
        <p className="mt-6">{cliente.razao_social}</p>
      </article>
    </>
  );
}
