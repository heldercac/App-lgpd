-- =====================================================================
-- Equipe e acessos: vários usuários na mesma consultoria, perfis de
-- acesso, login do cliente limitado à própria empresa e histórico de
-- alterações (responsabilização e prestação de contas, art. 6º, X).
--
-- Perfis:
--   admin     consultoria: tudo, inclusive equipe e convites
--   analista  consultoria: todos os clientes, lê e altera
--   leitura   consultoria: todos os clientes, só lê
--   cliente   pessoa da empresa atendida: só a própria empresa, só lê
--             (aprovações e envio de evidências entram por funções próprias)
-- =====================================================================

-- ---------------------------------------------------------------------
-- Perfis
-- ---------------------------------------------------------------------
alter table public.perfis drop constraint if exists perfis_papel_check;
update public.perfis set papel = 'analista' where papel = 'consultor';
alter table public.perfis
  add constraint perfis_papel_check check (papel in ('admin', 'analista', 'leitura', 'cliente')),
  alter column papel set default 'analista',
  add column if not exists email text,
  add column if not exists cliente_id uuid references public.clientes (id) on delete cascade,
  add column if not exists ativo boolean not null default true,
  add constraint perfis_cliente_papel check ((papel = 'cliente') = (cliente_id is not null));

update public.perfis p set email = u.email from auth.users u where u.id = p.id and p.email is null;

-- Usuário inativo não enxerga nada.
create or replace function public.minha_organizacao()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select organizacao_id from public.perfis where id = auth.uid() and ativo
$$;

create or replace function public.meu_papel()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select papel from public.perfis where id = auth.uid() and ativo
$$;

-- Empresa do usuário do cliente (null para a equipe da consultoria).
create or replace function public.meu_cliente()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select cliente_id from public.perfis where id = auth.uid() and ativo
$$;

create or replace function public.posso_editar()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.meu_papel() in ('admin', 'analista'), false)
$$;

-- Agora também prende o usuário do cliente à própria empresa.
-- (mesmo nome de parâmetro da 0001, exigência do create or replace)
create or replace function public.cliente_da_minha_organizacao(c uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.clientes cl
    where cl.id = c
      and cl.organizacao_id = public.minha_organizacao()
      and (public.meu_cliente() is null or cl.id = public.meu_cliente())
  )
$$;

-- O usuário do cliente só vê a própria empresa na tabela de clientes.
create policy "usuário do cliente vê só a própria empresa" on public.clientes
  as restrictive for select
  using (public.meu_cliente() is null or id = public.meu_cliente());

-- Perfis de leitura e do cliente não gravam: políticas restritivas somam-se às que já existem.
do $$
declare
  t text;
begin
  foreach t in array array[
    'clientes', 'processos', 'solicitacoes', 'incidentes', 'acoes', 'avaliacoes', 'sistemas', 'fornecedores',
    'compartilhamentos', 'documentos', 'riscos', 'relatorios_mensais', 'revisoes_riscos', 'relatorios_impacto',
    'avaliacoes_legitimo_interesse', 'transferencias_internacionais', 'acoes_educativas', 'sites_cookies'
  ] loop
    execute format('create policy "só quem edita inclui" on public.%I as restrictive for insert with check (public.posso_editar())', t);
    execute format('create policy "só quem edita altera" on public.%I as restrictive for update using (public.posso_editar())', t);
    execute format('create policy "só quem edita exclui" on public.%I as restrictive for delete using (public.posso_editar())', t);
  end loop;
end;
$$;

-- O administrador gerencia a equipe da própria consultoria.
create policy "admin altera perfis da organização" on public.perfis
  for update using (organizacao_id = public.minha_organizacao() and public.meu_papel() = 'admin')
  with check (organizacao_id = public.minha_organizacao());

-- ---------------------------------------------------------------------
-- Convites
-- ---------------------------------------------------------------------
create table public.convites (
  id              uuid primary key default gen_random_uuid(),
  organizacao_id  uuid not null references public.organizacoes (id) on delete cascade,
  email           text not null,
  nome            text,
  papel           text not null check (papel in ('admin', 'analista', 'leitura', 'cliente')),
  cliente_id      uuid references public.clientes (id) on delete cascade,
  token           text not null unique,
  criado_por      uuid references public.perfis (id) on delete set null,
  criado_em       timestamptz not null default now(),
  expira_em       timestamptz not null default now() + interval '14 days',
  aceito_em       timestamptz,
  check ((papel = 'cliente') = (cliente_id is not null))
);

create index convites_organizacao_idx on public.convites (organizacao_id);

alter table public.convites enable row level security;

create policy "admin gerencia convites" on public.convites
  for all using (organizacao_id = public.minha_organizacao() and public.meu_papel() = 'admin')
  with check (organizacao_id = public.minha_organizacao() and public.meu_papel() = 'admin');

-- Página pública do convite: só o necessário para a pessoa criar a senha.
create or replace function public.convite_publico(p_token text)
returns table (email text, nome text, papel text, organizacao text, cliente text, valido boolean)
language sql
stable
security definer
set search_path = public
as $$
  select v.email, v.nome, v.papel, o.nome, coalesce(c.nome_fantasia, c.razao_social),
         v.aceito_em is null and v.expira_em > now()
  from public.convites v
  join public.organizacoes o on o.id = v.organizacao_id
  left join public.clientes c on c.id = v.cliente_id
  where v.token = p_token
$$;

revoke all on function public.convite_publico(text) from public;
grant execute on function public.convite_publico(text) to anon, authenticated;

-- Cadastro: com convite válido (mesmo e-mail e token), entra na consultoria que convidou;
-- sem convite, cria uma consultoria nova, como antes.
create or replace function public.ao_criar_usuario()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  org_id uuid;
  v public.convites;
begin
  select * into v from public.convites
  where token = new.raw_user_meta_data ->> 'convite'
    and lower(email) = lower(new.email)
    and aceito_em is null and expira_em > now();

  if v.id is not null then
    insert into public.perfis (id, organizacao_id, nome, papel, email, cliente_id)
    values (new.id, v.organizacao_id, coalesce(nullif(new.raw_user_meta_data ->> 'nome', ''), v.nome, new.email), v.papel, new.email, v.cliente_id);
    update public.convites set aceito_em = now() where id = v.id;
    return new;
  end if;

  insert into public.organizacoes (nome)
  values (coalesce(new.raw_user_meta_data ->> 'organizacao', 'Minha consultoria'))
  returning id into org_id;

  insert into public.perfis (id, organizacao_id, nome, papel, email)
  values (new.id, org_id, coalesce(new.raw_user_meta_data ->> 'nome', new.email), 'admin', new.email);

  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Histórico de alterações
-- Gravado por gatilho em cada tabela do cliente: quem, quando, o quê e quais campos.
-- Guarda os nomes dos campos alterados, não os valores (minimização, art. 6º, III).
-- ---------------------------------------------------------------------
create table public.historico_alteracoes (
  id              bigserial primary key,
  organizacao_id  uuid not null references public.organizacoes (id) on delete cascade,
  cliente_id      uuid references public.clientes (id) on delete cascade,
  tabela          text not null,
  registro_id     text not null,
  descricao       text,
  operacao        text not null check (operacao in ('inclusao', 'alteracao', 'exclusao')),
  campos          text[] not null default '{}',
  usuario_id      uuid,
  usuario_nome    text,
  em              timestamptz not null default now()
);

create index historico_cliente_idx on public.historico_alteracoes (cliente_id, em desc);

alter table public.historico_alteracoes enable row level security;

create policy "histórico dos meus clientes" on public.historico_alteracoes
  for select using (public.cliente_da_minha_organizacao(cliente_id));

create or replace function public.registrar_historico()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  novo jsonb := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
  velho jsonb := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  linha jsonb := coalesce(novo, velho);
  cli uuid := case when tg_table_name = 'clientes' then (linha ->> 'id')::uuid else (linha ->> 'cliente_id')::uuid end;
  org uuid;
  alterados text[] := '{}';
  k text;
begin
  select organizacao_id into org from public.clientes where id = cli;
  if org is null then
    return null; -- cliente excluído em cascata
  end if;
  if tg_op = 'UPDATE' then
    for k in select jsonb_object_keys(novo) loop
      if k not in ('atualizado_em') and novo -> k is distinct from velho -> k then
        alterados := alterados || k;
      end if;
    end loop;
    if array_length(alterados, 1) is null then
      return null;
    end if;
  end if;
  insert into public.historico_alteracoes (organizacao_id, cliente_id, tabela, registro_id, descricao, operacao, campos, usuario_id, usuario_nome)
  values (
    org, cli, tg_table_name, linha ->> 'id',
    left(coalesce(linha ->> 'titulo', linha ->> 'nome', linha ->> 'destinatario', linha ->> 'protocolo', linha ->> 'razao_social', linha ->> 'dominio'), 200),
    case tg_op when 'INSERT' then 'inclusao' when 'UPDATE' then 'alteracao' else 'exclusao' end,
    alterados,
    auth.uid(),
    coalesce((select nome from public.perfis where id = auth.uid()), 'Canal público (portal, questionário ou banner)')
  );
  return null;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'clientes', 'processos', 'solicitacoes', 'incidentes', 'acoes', 'avaliacoes', 'sistemas', 'fornecedores',
    'compartilhamentos', 'documentos', 'riscos', 'relatorios_mensais', 'revisoes_riscos', 'relatorios_impacto',
    'avaliacoes_legitimo_interesse', 'transferencias_internacionais', 'acoes_educativas', 'sites_cookies'
  ] loop
    execute format('create trigger trg_historico after insert or update or delete on public.%I for each row execute function public.registrar_historico()', t);
  end loop;
end;
$$;
