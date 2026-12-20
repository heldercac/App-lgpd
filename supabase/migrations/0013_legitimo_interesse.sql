-- =====================================================================
-- Avaliação de legítimo interesse (LGPD, arts. 7º, IX, e 10): teste de
-- balanceamento em três fases, com respostas, salvaguardas, conclusão e versões.
-- =====================================================================

create table public.avaliacoes_legitimo_interesse (
  id               uuid primary key default gen_random_uuid(),
  cliente_id       uuid not null references public.clientes (id) on delete cascade,
  processo_id      uuid not null references public.processos (id) on delete cascade,
  titulo           text not null,
  interessado      text not null default 'controlador' check (interessado in ('controlador', 'terceiro')),
  interesse        text,
  respostas        jsonb not null default '{}'::jsonb,
  salvaguardas     text,
  conclusao        text check (conclusao in ('favoravel', 'favoravel_salvaguardas', 'desfavoravel')),
  parecer          text,
  situacao         text not null default 'rascunho' check (situacao in ('rascunho', 'aprovado')),
  versao           integer not null default 0,
  aprovado_em      date,
  aprovado_por     text,
  proxima_revisao  date,
  versoes          jsonb not null default '[]'::jsonb,
  acao_ids         uuid[] not null default '{}',
  criado_em        timestamptz not null default now(),
  atualizado_em    timestamptz not null default now()
);

create index avaliacoes_legitimo_interesse_cliente_idx on public.avaliacoes_legitimo_interesse (cliente_id);

alter table public.avaliacoes_legitimo_interesse enable row level security;

create policy "avaliações de legítimo interesse dos meus clientes" on public.avaliacoes_legitimo_interesse
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));
