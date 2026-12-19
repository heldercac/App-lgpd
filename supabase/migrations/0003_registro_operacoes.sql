-- =====================================================================
-- Registro das operações de tratamento (art. 37), campos complementares:
-- processos (com mais campos), compartilhamentos, sistemas e fornecedores,
-- todos com análise de risco 5 × 5 (impacto × probabilidade).
-- =====================================================================

alter table public.processos
  add column codigo                 text,
  add column descricao              text,
  add column proposito              text,
  add column volume                 text,
  add column meio                   text,
  add column papel                  text,
  add column infraestrutura         text,
  add column acesso                 text,
  add column tratamentos            text[] not null default '{}',
  add column frequencia             text,
  add column detalhamento_base      text,
  add column base_retencao          text,
  add column transferencia_interna  text,
  add column sistema_ids            uuid[] not null default '{}',
  add column fornecedor_ids         uuid[] not null default '{}',
  add column precisa_consentimento  boolean,
  add column quando_coleta          text,
  add column onde_coleta            text,
  add column exclusao_possivel      boolean,
  add column observacoes            text,
  add column risco_descricao        text,
  add column impacto                smallint check (impacto between 1 and 5),
  add column probabilidade          smallint check (probabilidade between 1 and 5),
  add column acao_controle          text,
  add column acao_prazo             date,
  add column acao_responsavel       text;

create table public.sistemas (
  id                    uuid primary key default gen_random_uuid(),
  cliente_id            uuid not null references public.clientes (id) on delete cascade,
  nome                  text not null,
  hospedagem            text,
  certificacoes         text,
  responsavel_ambiente  text,
  responsavel_operacao  text,
  localizacao           text,
  observacoes           text,
  risco_descricao       text,
  impacto               smallint check (impacto between 1 and 5),
  probabilidade         smallint check (probabilidade between 1 and 5),
  acao_controle         text,
  acao_prazo            date,
  acao_responsavel      text
);

create table public.fornecedores (
  id                      uuid primary key default gen_random_uuid(),
  cliente_id              uuid not null references public.clientes (id) on delete cascade,
  nome                    text not null,
  razao_social            text,
  cnpj                    text,
  contrato                text,
  area                    text,
  objeto                  text,
  inicio                  date,
  vigencia                text,
  renovacao               text,
  criticidade             text,
  tipos_dados             text,
  comentarios             text,
  encarregado_nome                text,
  encarregado_email               text,
  qualificacao_tipo       text,
  qualificacao_data       date,
  qualificacao_resultado  text,
  risco_descricao         text,
  impacto                 smallint check (impacto between 1 and 5),
  probabilidade           smallint check (probabilidade between 1 and 5),
  acao_controle           text,
  acao_prazo              date,
  acao_responsavel        text
);

create table public.compartilhamentos (
  id                uuid primary key default gen_random_uuid(),
  cliente_id        uuid not null references public.clientes (id) on delete cascade,
  processo_id       uuid references public.processos (id) on delete set null,
  origem            text,
  destino           text not null,
  dados             text,
  dados_sensiveis   boolean not null default false,
  meio              text,
  volume            text,
  frequencia        text,
  metodo            text,
  internacional     boolean not null default false,
  observacoes       text,
  risco_descricao   text,
  impacto           smallint check (impacto between 1 and 5),
  probabilidade     smallint check (probabilidade between 1 and 5),
  acao_controle     text,
  acao_prazo        date,
  acao_responsavel  text
);

create index on public.sistemas (cliente_id);
create index on public.fornecedores (cliente_id);
create index on public.compartilhamentos (cliente_id);
create index on public.compartilhamentos (processo_id);

alter table public.sistemas          enable row level security;
alter table public.fornecedores      enable row level security;
alter table public.compartilhamentos enable row level security;

create policy "sistemas dos meus clientes" on public.sistemas
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));

create policy "fornecedores dos meus clientes" on public.fornecedores
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));

create policy "compartilhamentos dos meus clientes" on public.compartilhamentos
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));
