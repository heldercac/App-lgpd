-- =====================================================================
-- Cookies e consentimento (LGPD, arts. 7º, I, 8º e 9º): sites do cliente
-- com banner, lista de cookies por categoria e o registro de cada escolha
-- dos visitantes (prova do consentimento, art. 8º, § 2º).
-- O banner roda no site do cliente, sem login: lê a configuração e grava
-- a escolha só pelas duas funções security definer do fim do arquivo.
-- =====================================================================

create table public.sites_cookies (
  id               uuid primary key default gen_random_uuid(),
  cliente_id       uuid not null references public.clientes (id) on delete cascade,
  nome             text not null default 'Site',
  dominio          text not null default '',
  chave            text not null unique check (chave ~ '^[a-z0-9]{8,40}$'),
  ativo            boolean not null default true,
  banner           jsonb not null default '{}'::jsonb,   -- {titulo, texto, posicao, cor, politica_url}
  cookies          jsonb not null default '[]'::jsonb,   -- [{nome, fornecedor, categoria, finalidade, duracao, terceiro, pais}]
  versao           integer not null default 1,
  assinatura       text not null default '',
  revisado_em      date,
  proxima_revisao  date,
  criado_em        timestamptz not null default now(),
  atualizado_em    timestamptz not null default now()
);

create index sites_cookies_cliente_idx on public.sites_cookies (cliente_id);

-- Sem IP: identificador aleatório criado no navegador, versão do banner, categorias, página e navegador resumido.
create table public.consentimentos_cookies (
  id             uuid primary key default gen_random_uuid(),
  cliente_id     uuid not null references public.clientes (id) on delete cascade,
  site_id        uuid not null references public.sites_cookies (id) on delete restrict,
  registrado_em  timestamptz not null default now(),
  identificador  text not null check (identificador ~ '^[a-zA-Z0-9-]{8,64}$'),
  versao         integer not null,
  escolhas       jsonb not null,                          -- {funcionais, estatisticas, publicidade}
  acao           text not null check (acao in ('aceitar_todos', 'rejeitar', 'personalizar')),
  pagina         text,
  navegador      text
);

create index consentimentos_cookies_site_idx on public.consentimentos_cookies (site_id, registrado_em desc);
create index consentimentos_cookies_cliente_idx on public.consentimentos_cookies (cliente_id, registrado_em desc);

alter table public.sites_cookies enable row level security;
alter table public.consentimentos_cookies enable row level security;

create policy "sites com banner dos meus clientes" on public.sites_cookies
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));

-- os registros são prova: a consultoria lê, ninguém altera
create policy "consentimentos dos meus clientes" on public.consentimentos_cookies
  for select using (public.cliente_da_minha_organizacao(cliente_id));

-- último registro de cada site (respeita a RLS de quem consulta)
create view public.ultimo_consentimento_cookies with (security_invoker = true) as
  select cliente_id, site_id, max(registrado_em) as ultimo
  from public.consentimentos_cookies
  group by cliente_id, site_id;

-- ---------------------------------------------------------------------
-- Funções públicas do banner
-- ---------------------------------------------------------------------
create or replace function public.site_cookies_publico(p_chave text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select to_jsonb(s) - 'assinatura' || jsonb_build_object(
    'cliente', jsonb_build_object(
      'razao_social', c.razao_social, 'nome_fantasia', c.nome_fantasia,
      'encarregado_nome', c.encarregado_nome, 'encarregado_email', c.encarregado_email, 'slug', c.slug))
  from public.sites_cookies s
  join public.clientes c on c.id = s.cliente_id
  where s.chave = p_chave and s.ativo and c.situacao <> 'pausado'
$$;

create or replace function public.registrar_consentimento_cookies(
  p_chave text,
  p_identificador text,
  p_versao integer,
  p_escolhas jsonb,
  p_acao text,
  p_pagina text,
  p_navegador text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_site public.sites_cookies;
begin
  select s.* into v_site
  from public.sites_cookies s join public.clientes c on c.id = s.cliente_id
  where s.chave = p_chave and s.ativo and c.situacao <> 'pausado';
  if v_site.id is null then
    raise exception 'Site não encontrado';
  end if;

  insert into public.consentimentos_cookies (cliente_id, site_id, identificador, versao, escolhas, acao, pagina, navegador)
  values (
    v_site.cliente_id, v_site.id, p_identificador, least(greatest(coalesce(p_versao, v_site.versao), 1), v_site.versao),
    jsonb_build_object(
      'funcionais', coalesce((p_escolhas ->> 'funcionais')::boolean, false),
      'estatisticas', coalesce((p_escolhas ->> 'estatisticas')::boolean, false),
      'publicidade', coalesce((p_escolhas ->> 'publicidade')::boolean, false)),
    p_acao, left(p_pagina, 300), left(p_navegador, 60)
  );
end;
$$;

revoke all on function public.site_cookies_publico(text) from public;
revoke all on function public.registrar_consentimento_cookies(text, text, integer, jsonb, text, text, text) from public;
grant execute on function public.site_cookies_publico(text) to anon, authenticated;
grant execute on function public.registrar_consentimento_cookies(text, text, integer, jsonb, text, text, text) to anon, authenticated;
