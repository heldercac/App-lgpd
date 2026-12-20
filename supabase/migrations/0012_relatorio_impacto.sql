-- =====================================================================
-- Relatório de impacto à proteção de dados pessoais (LGPD, arts. 5º, XVII, e 38).
-- Riscos, versões aprovadas e ações do plano ficam em colunas jsonb/uuid[].
-- =====================================================================

create table public.relatorios_impacto (
  id                   uuid primary key default gen_random_uuid(),
  cliente_id           uuid not null references public.clientes (id) on delete cascade,
  titulo               text not null,
  codigo               text,
  processo_ids         uuid[] not null default '{}',
  motivos              text[] not null default '{}',
  criterios            text[] not null default '{}',
  natureza             text,
  escopo               text,
  contexto             text,
  finalidade           text,
  necessidade          text,
  seguranca            text,
  partes_consultadas   text,
  riscos               jsonb not null default '[]'::jsonb,
  conclusao            text,
  parecer_encarregado  text,
  situacao             text not null default 'rascunho' check (situacao in ('rascunho', 'em_revisao', 'aprovado')),
  versao               integer not null default 0,
  aprovado_em          date,
  aprovado_por         text,
  proxima_revisao      date,
  versoes              jsonb not null default '[]'::jsonb,
  acao_ids             uuid[] not null default '{}',
  criado_em            timestamptz not null default now(),
  atualizado_em        timestamptz not null default now()
);

create index relatorios_impacto_cliente_idx on public.relatorios_impacto (cliente_id);

alter table public.relatorios_impacto enable row level security;

create policy "relatórios de impacto dos meus clientes" on public.relatorios_impacto
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));
