-- =====================================================================
-- Biblioteca de documentos: políticas, termos e documentos do programa de
-- governança em privacidade (art. 50), com versão, aprovação e revisão.
-- =====================================================================

create table public.documentos (
  id               uuid primary key default gen_random_uuid(),
  cliente_id       uuid not null references public.clientes (id) on delete cascade,
  modelo           text not null,
  titulo           text not null,
  codigo           text,
  parametros       jsonb not null default '{}'::jsonb,
  conteudo         text not null default '',
  situacao         text not null default 'rascunho' check (situacao in ('rascunho', 'em_revisao', 'aprovado')),
  versao           integer not null default 0,
  aprovado_em      timestamptz,
  aprovado_por     text,
  proxima_revisao  date,
  -- versões aprovadas: [{ versao, aprovado_em, aprovado_por, alteracoes, conteudo }]
  versoes          jsonb not null default '[]'::jsonb,
  criado_em        timestamptz not null default now(),
  atualizado_em    timestamptz not null default now()
);

create index documentos_cliente_idx on public.documentos (cliente_id);

alter table public.documentos enable row level security;

create policy "documentos dos meus clientes" on public.documentos
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));
