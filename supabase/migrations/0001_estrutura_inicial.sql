-- =====================================================================
-- App LGPD — estrutura inicial
-- Execute no Supabase: SQL Editor > New query > cole e rode.
--
-- Modelo multiempresa:
--   organizacoes  = a consultoria (cada conta de consultoria é uma organização)
--   perfis        = usuários da consultoria (ligados ao auth.users)
--   clientes      = empresas atendidas pela consultoria
--   demais tabelas pertencem a um cliente
--
-- O isolamento é feito por Row Level Security: um usuário só enxerga
-- clientes da própria organização, e tudo que pertence a esses clientes.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Organização (consultoria) e perfis
-- ---------------------------------------------------------------------
create table public.organizacoes (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,
  criado_em   timestamptz not null default now()
);

create table public.perfis (
  id               uuid primary key references auth.users (id) on delete cascade,
  organizacao_id   uuid not null references public.organizacoes (id) on delete cascade,
  nome             text not null,
  papel            text not null default 'consultor' check (papel in ('admin', 'consultor')),
  criado_em        timestamptz not null default now()
);

-- Organização do usuário logado. security definer evita recursão nas policies.
create or replace function public.minha_organizacao()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select organizacao_id from public.perfis where id = auth.uid()
$$;

-- Ao criar um usuário pelo cadastro, cria a organização e o perfil dele.
-- O nome da consultoria vem em raw_user_meta_data.organizacao.
create or replace function public.ao_criar_usuario()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  org_id uuid;
begin
  insert into public.organizacoes (nome)
  values (coalesce(new.raw_user_meta_data ->> 'organizacao', 'Minha consultoria'))
  returning id into org_id;

  insert into public.perfis (id, organizacao_id, nome, papel)
  values (new.id, org_id, coalesce(new.raw_user_meta_data ->> 'nome', new.email), 'admin');

  return new;
end;
$$;

create trigger trg_ao_criar_usuario
after insert on auth.users
for each row execute function public.ao_criar_usuario();

-- ---------------------------------------------------------------------
-- Clientes da consultoria
-- ---------------------------------------------------------------------
create table public.clientes (
  id                  uuid primary key default gen_random_uuid(),
  organizacao_id      uuid not null default public.minha_organizacao()
                      references public.organizacoes (id) on delete cascade,
  razao_social        text not null,
  nome_fantasia       text,
  cnpj                text,
  setor               text,
  encarregado_nome    text,
  encarregado_email   text,
  -- usado no endereço do portal do titular: /portal/<slug>
  slug                text not null unique,
  situacao            text not null default 'implantacao'
                      check (situacao in ('implantacao', 'manutencao', 'pausado')),
  criado_em           timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Inventário de dados pessoais (ROPA — art. 37)
-- ---------------------------------------------------------------------
create table public.processos (
  id                          uuid primary key default gen_random_uuid(),
  cliente_id                  uuid not null references public.clientes (id) on delete cascade,
  nome                        text not null,
  area                        text not null,
  finalidade                  text not null,
  base_legal                  text not null,
  categorias_titulares        text[] not null default '{}',
  dados_pessoais              text[] not null default '{}',
  dados_sensiveis             boolean not null default false,
  compartilhamento            text,
  retencao                    text,
  transferencia_internacional boolean not null default false,
  risco                       text not null default 'medio' check (risco in ('baixo', 'medio', 'alto')),
  responsavel                 text,
  atualizado_em               timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Solicitações de titulares (art. 18)
-- ---------------------------------------------------------------------
create sequence public.protocolo_seq;

create table public.solicitacoes (
  id              uuid primary key default gen_random_uuid(),
  cliente_id      uuid not null references public.clientes (id) on delete cascade,
  protocolo       text not null unique
                  default to_char(now(), 'YYYY') || '-' || lpad(nextval('public.protocolo_seq')::text, 5, '0'),
  titular_nome    text not null,
  titular_email   text not null,
  tipo            text not null,
  descricao       text,
  situacao        text not null default 'recebida'
                  check (situacao in ('recebida', 'em_analise', 'respondida', 'indeferida')),
  canal           text not null default 'portal',
  recebida_em     timestamptz not null default now(),
  -- art. 19, II: até 15 dias para a declaração completa
  prazo_em        timestamptz not null default now() + interval '15 days',
  respondida_em   timestamptz,
  resposta        text
);

-- ---------------------------------------------------------------------
-- Incidentes de segurança (art. 48 e Resolução CD/ANPD nº 15/2024)
-- ---------------------------------------------------------------------
create table public.incidentes (
  id                     uuid primary key default gen_random_uuid(),
  cliente_id             uuid not null references public.clientes (id) on delete cascade,
  titulo                 text not null,
  descricao              text,
  detectado_em           timestamptz not null default now(),
  gravidade              text not null default 'media' check (gravidade in ('baixa', 'media', 'alta')),
  titulares_afetados     integer,
  dados_afetados         text,
  situacao               text not null default 'aberto'
                         check (situacao in ('aberto', 'em_tratamento', 'encerrado')),
  comunicado_anpd        boolean not null default false,
  comunicado_titulares   boolean not null default false
);

-- ---------------------------------------------------------------------
-- Plano de ação
-- ---------------------------------------------------------------------
create table public.acoes (
  id            uuid primary key default gen_random_uuid(),
  cliente_id    uuid not null references public.clientes (id) on delete cascade,
  titulo        text not null,
  area          text,
  prioridade    text not null default 'media' check (prioridade in ('baixa', 'media', 'alta')),
  responsavel   text,
  prazo         date,
  situacao      text not null default 'a_fazer'
                check (situacao in ('a_fazer', 'em_andamento', 'concluida')),
  criado_em     timestamptz not null default now()
);

create index on public.clientes (organizacao_id);
create index on public.processos (cliente_id);
create index on public.solicitacoes (cliente_id, situacao);
create index on public.incidentes (cliente_id, situacao);
create index on public.acoes (cliente_id, situacao);

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.organizacoes enable row level security;
alter table public.perfis       enable row level security;
alter table public.clientes     enable row level security;
alter table public.processos    enable row level security;
alter table public.solicitacoes enable row level security;
alter table public.incidentes   enable row level security;
alter table public.acoes        enable row level security;

create policy "ver a própria organização" on public.organizacoes
  for select using (id = public.minha_organizacao());

create policy "ver perfis da organização" on public.perfis
  for select using (organizacao_id = public.minha_organizacao());

create policy "clientes da organização" on public.clientes
  for all
  using (organizacao_id = public.minha_organizacao())
  with check (organizacao_id = public.minha_organizacao());

-- Cliente pertence à organização do usuário?
create or replace function public.cliente_da_minha_organizacao(c uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.clientes
    where id = c and organizacao_id = public.minha_organizacao()
  )
$$;

create policy "processos dos meus clientes" on public.processos
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));

create policy "solicitações dos meus clientes" on public.solicitacoes
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));

create policy "incidentes dos meus clientes" on public.incidentes
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));

create policy "ações dos meus clientes" on public.acoes
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));

-- ---------------------------------------------------------------------
-- Portal público do titular
-- O visitante não tem login: só pode consultar o nome do cliente pelo
-- slug e registrar uma solicitação, sempre por estas duas funções.
-- ---------------------------------------------------------------------
create or replace function public.portal_cliente(p_slug text)
returns table (nome text, encarregado_nome text, encarregado_email text)
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(nome_fantasia, razao_social), encarregado_nome, encarregado_email
  from public.clientes
  where slug = p_slug and situacao <> 'pausado'
$$;

create or replace function public.registrar_solicitacao(
  p_slug text,
  p_nome text,
  p_email text,
  p_tipo text,
  p_descricao text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cliente uuid;
  v_protocolo text;
begin
  select id into v_cliente from public.clientes where slug = p_slug and situacao <> 'pausado';
  if v_cliente is null then
    raise exception 'Portal não encontrado';
  end if;

  if length(coalesce(p_nome, '')) < 3 or position('@' in coalesce(p_email, '')) = 0 then
    raise exception 'Nome e e-mail são obrigatórios';
  end if;

  insert into public.solicitacoes (cliente_id, titular_nome, titular_email, tipo, descricao, canal)
  values (v_cliente, left(p_nome, 200), left(p_email, 200), left(p_tipo, 100), left(p_descricao, 4000), 'portal')
  returning protocolo into v_protocolo;

  return v_protocolo;
end;
$$;

revoke all on function public.portal_cliente(text) from public;
revoke all on function public.registrar_solicitacao(text, text, text, text, text) from public;
grant execute on function public.portal_cliente(text) to anon, authenticated;
grant execute on function public.registrar_solicitacao(text, text, text, text, text) to anon, authenticated;
