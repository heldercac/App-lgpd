-- =====================================================================
-- Ações educativas (LGPD, art. 41, § 2º, III, e art. 50): orientação de
-- funcionários e contratados, com participantes, pauta e avaliação de
-- eficácia. Regra do programa: cada área do registro a cada 12 meses.
-- =====================================================================

create table public.acoes_educativas (
  id                   uuid primary key default gen_random_uuid(),
  cliente_id           uuid not null references public.clientes (id) on delete cascade,
  titulo               text not null,
  tipo                 text not null default 'especifica'
                       check (tipo in ('integracao', 'reciclagem', 'especifica', 'palestra', 'comunicado')),
  temas                text[] not null default '{}',
  areas                text[] not null default '{}',   -- vazio = todas as áreas
  publico              text,
  modalidade           text check (modalidade in ('presencial', 'online', 'gravada', 'material')),
  instrutor            text,
  data                 date,
  duracao_min          integer,
  conteudo             text,
  material_url         text,
  participantes        jsonb not null default '[]'::jsonb, -- [{nome, area, presente, nota}]
  confidencialidade    boolean not null default false,
  situacao             text not null default 'planejada' check (situacao in ('planejada', 'realizada', 'cancelada')),
  eficacia_prevista    date,
  eficacia_em          date,
  eficacia_resultado   text check (eficacia_resultado in ('eficaz', 'parcial', 'nao_eficaz')),
  eficacia_metodo      text,
  eficacia_observacao  text,
  acao_ids             uuid[] not null default '{}',
  criado_em            timestamptz not null default now(),
  atualizado_em        timestamptz not null default now()
);

create index acoes_educativas_cliente_idx on public.acoes_educativas (cliente_id, data);

alter table public.acoes_educativas enable row level security;

create policy "ações educativas dos meus clientes" on public.acoes_educativas
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));
