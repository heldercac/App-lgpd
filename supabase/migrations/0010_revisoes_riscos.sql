-- =====================================================================
-- Revisão periódica (semestral) do mapa de riscos: ata da reunião com o retrato
-- dos riscos na data, conclusões e propostas de ação (prazo de 30 dias).
-- =====================================================================

create table public.revisoes_riscos (
  id                        uuid primary key default gen_random_uuid(),
  cliente_id                uuid not null references public.clientes (id) on delete cascade,
  realizada_em              date not null,
  participantes             text,
  contexto                  text,
  conclusoes                text,
  propostas                 text,
  acao_ids                  uuid[] not null default '{}',
  apresentada_diretoria_em  date,
  proxima_em                date not null,
  resumo                    jsonb not null default '{}'::jsonb,
  riscos                    jsonb not null default '[]'::jsonb,
  registrado_por            text,
  criado_em                 timestamptz not null default now()
);

create index revisoes_riscos_cliente_idx on public.revisoes_riscos (cliente_id, realizada_em desc);

alter table public.revisoes_riscos enable row level security;

create policy "revisões de riscos dos meus clientes" on public.revisoes_riscos
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));
