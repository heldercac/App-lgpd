"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChartColumn,
  AlertTriangle,
  Building2,
  ClipboardCheck,
  ExternalLink,
  FileStack,
  Inbox,
  LayoutList,
  ListChecks,
  LogOut,
  SquareGanttChart,
  FileText,
  Grid3x3,
 FileBarChart, CalendarClock, ShieldCheck, Scale, Globe, GraduationCap, Cookie, History, Users } from "lucide-react";
import type { ComponentType } from "react";

interface ClienteResumo {
  id: string;
  nome: string;
  slug: string;
}

interface Props {
  clientes: ClienteResumo[];
  usuario: { id: string; nome: string; organizacao: string; papel: "admin" | "analista" | "leitura" | "cliente" };
  /** modo demonstração: usuários para trocar de perfil */
  demo?: { id: string; rotulo: string }[];
}

function Item({
  href,
  rotulo,
  icone: Icone,
  ativo,
  contagem,
}: {
  href: string;
  rotulo: string;
  icone: ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  ativo: boolean;
  contagem?: number;
}) {
  return (
    <Link
      href={href}
      className={`flex min-h-8 items-center gap-2.5 rounded-[4px] px-2 py-1 text-[13.5px] leading-tight transition-colors ${
        ativo ? "bg-superficie font-medium text-tinta shadow-[0_0_0_1px_var(--color-linha)]" : "text-tinta-2 hover:bg-linha/50 hover:text-tinta"
      }`}
    >
      <Icone size={15} strokeWidth={1.75} className={ativo ? "text-marca" : "text-tinta-3"} />
      <span className="flex-1">{rotulo}</span>
      {contagem ? <span className="text-[12px] text-tinta-3">{contagem}</span> : null}
    </Link>
  );
}

const SECOES = [
  { trecho: "", rotulo: "Visão geral", icone: LayoutList },
  { trecho: "/indicadores", rotulo: "Indicadores", icone: ChartColumn },
  { trecho: "/diagnosticos", rotulo: "Diagnósticos", icone: ClipboardCheck },
  { trecho: "/inventario", rotulo: "Registro das operações", icone: FileStack },
  { trecho: "/riscos", rotulo: "Mapa de riscos", icone: Grid3x3 },
  { trecho: "/impacto", rotulo: "Relatório de impacto", icone: ShieldCheck },
  { trecho: "/legitimo-interesse", rotulo: "Legítimo interesse", icone: Scale },
  { trecho: "/transferencias", rotulo: "Transferência internacional", icone: Globe },
  { trecho: "/cookies", rotulo: "Cookies e consentimento", icone: Cookie },
  { trecho: "/documentos", rotulo: "Documentos", icone: FileText },
  { trecho: "/titulares", rotulo: "Requerimentos de titulares", icone: Inbox },
  { trecho: "/incidentes", rotulo: "Incidentes e não conformidades", icone: AlertTriangle },
  { trecho: "/acoes-educativas", rotulo: "Ações educativas", icone: GraduationCap },
  { trecho: "/plano", rotulo: "Plano de ação", icone: ListChecks },
  { trecho: "/relatorio", rotulo: "Relatório do encarregado", icone: FileBarChart },
  { trecho: "/historico", rotulo: "Histórico de alterações", icone: History },
];

const ROTULO_PAPEL = { admin: "Administrador", analista: "Analista", leitura: "Somente leitura", cliente: "Cliente" } as const;

export function BarraLateral({ clientes, usuario, demo }: Props) {
  const caminho = usePathname();
  const router = useRouter();

  const partes = caminho.split("/");
  const clienteId = partes[1] === "c" ? partes[2] : undefined;
  const secaoAtual = clienteId ? "/" + (partes[3] ?? "") : "";
  const clienteAtual = clientes.find((c) => c.id === clienteId);

  function trocarCliente(id: string) {
    if (!id) return;
    // Mantém a mesma seção ao trocar de cliente (ex.: inventário → inventário)
    const secao = SECOES.find((s) => s.trecho && secaoAtual.startsWith(s.trecho))?.trecho ?? "";
    router.push(`/c/${id}${secao}`);
  }

  return (
    <aside className="sticky top-0 print:hidden flex h-screen w-[248px] shrink-0 flex-col border-r border-linha bg-lateral">
      <div className="px-4 pb-3 pt-4">
        <div className="text-[13px] font-semibold leading-tight">{usuario.organizacao || "Consultoria"}</div>
        <div className="text-[12px] text-tinta-3">Gestão LGPD</div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5">
        {usuario.papel !== "cliente" && (
          <div className="space-y-px">
            <Item href="/" rotulo="Painel" icone={SquareGanttChart} ativo={caminho === "/"} />
            <Item href="/clientes" rotulo="Clientes" icone={Building2} ativo={caminho.startsWith("/clientes")} contagem={clientes.length} />
            <Item href="/reavaliacoes" rotulo="Reavaliações" icone={CalendarClock} ativo={caminho.startsWith("/reavaliacoes")} />
            <Item href="/equipe" rotulo="Equipe e acessos" icone={Users} ativo={caminho.startsWith("/equipe")} />
          </div>
        )}

        <div className={usuario.papel === "cliente" ? "px-2" : "mt-6 px-2"}>
          <label htmlFor="cliente" className="rotulo">
            {usuario.papel === "cliente" ? "Empresa" : "Cliente"}
          </label>
          {usuario.papel === "cliente" ? (
            <div className="mt-1.5 text-[13.5px] font-medium">{clientes[0]?.nome}</div>
          ) : (
          <select
            id="cliente"
            value={clienteId ?? ""}
            onChange={(e) => trocarCliente(e.target.value)}
            className="campo mt-1.5 h-8 py-0 text-[13px]"
          >
            <option value="" disabled>
              Selecione…
            </option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
          )}
        </div>

        {clienteAtual ? (
          <div className="mt-2 space-y-px">
            {SECOES.map((s) => (
              <Item
                key={s.trecho}
                href={`/c/${clienteAtual.id}${s.trecho}`}
                rotulo={s.rotulo}
                icone={s.icone}
                ativo={s.trecho ? secaoAtual.startsWith(s.trecho) : secaoAtual === "/"}
              />
            ))}
            <a
              href={`/portal/${clienteAtual.slug}`}
              target="_blank"
              className="flex h-8 items-center gap-2.5 rounded-[4px] px-2 text-[13.5px] text-tinta-2 hover:bg-linha/50 hover:text-tinta"
            >
              <ExternalLink size={15} strokeWidth={1.75} className="text-tinta-3" />
              Portal do titular
            </a>
          </div>
        ) : (
          <p className="mt-2 px-2 text-[12.5px] leading-snug text-tinta-3">
            Escolha um cliente para ver o registro das operações, requerimentos, incidentes e plano de ação.
          </p>
        )}
      </nav>

      <div className="border-t border-linha px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-medium">{usuario.nome}</div>
            <div className="text-[11.5px] text-tinta-3">{ROTULO_PAPEL[usuario.papel]}</div>
          </div>
          {!demo && (
            <form action="/sair" method="post">
              <button title="Sair" className="rounded p-1 text-tinta-3 hover:bg-linha/60 hover:text-tinta">
                <LogOut size={15} strokeWidth={1.75} />
              </button>
            </form>
          )}
        </div>
        {demo && (
          <form action="/demo/usuario" method="get" className="mt-2" data-leitura-ok="">
            <label htmlFor="demo-usuario" className="rotulo">Ver como</label>
            <select
              id="demo-usuario"
              name="id"
              defaultValue={usuario.id}
              onChange={(e) => e.currentTarget.form?.requestSubmit()}
              className="campo mt-1 h-8 py-0 text-[12.5px]"
            >
              {demo.map((d) => (
                <option key={d.id} value={d.id}>{d.rotulo}</option>
              ))}
            </select>
          </form>
        )}
      </div>
    </aside>
  );
}
