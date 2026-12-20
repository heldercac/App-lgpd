-- =====================================================================
-- Transferência internacional de dados pessoais (LGPD, arts. 33 a 36;
-- Res. CD/ANPD nº 19/2024): destinatário, país, mecanismo e verificação.
-- =====================================================================

create table public.transferencias_internacionais (
  id                  uuid primary key default gen_random_uuid(),
  cliente_id          uuid not null references public.clientes (id) on delete cascade,
  processo_ids        uuid[] not null default '{}',
  destinatario        text not null,
  fornecedor_id       uuid references public.fornecedores (id) on delete set null,
  sistema_id          uuid references public.sistemas (id) on delete set null,
  paises              text,
  papel_destinatario  text check (papel_destinatario in ('operador', 'controlador')),
  dados               text,
  dados_sensiveis     boolean not null default false,
  finalidade          text,
  mecanismo           text,
  mecanismo_detalhe   text,
  instrumento_em      date,
  respostas           jsonb not null default '{}'::jsonb,
  medidas             text,
  conclusao           text,
  avaliado_em         date,
  avaliado_por        text,
  proxima_revisao     date,
  acao_ids            uuid[] not null default '{}',
  criado_em           timestamptz not null default now(),
  atualizado_em       timestamptz not null default now()
);

create index transferencias_internacionais_cliente_idx on public.transferencias_internacionais (cliente_id);

alter table public.transferencias_internacionais enable row level security;

create policy "transferências internacionais dos meus clientes" on public.transferencias_internacionais
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));
