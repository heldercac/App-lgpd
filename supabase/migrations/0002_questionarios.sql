-- =====================================================================
-- Questionários (diagnóstico situacional e, futuramente, fornecedores,
-- setores, LIA, TIA...). O conteúdo das perguntas fica no código;
-- aqui ficam só as respostas, num campo jsonb: { "<pergunta>": { "valor": "sim", "obs": "..." } }
-- =====================================================================

create table public.avaliacoes (
  id                  uuid primary key default gen_random_uuid(),
  cliente_id          uuid not null references public.clientes (id) on delete cascade,
  modelo              text not null,
  titulo              text not null,
  respondente_nome    text,
  respondente_email   text,
  -- link público para responder sem login: /q/<token>
  token               text not null unique default encode(gen_random_bytes(18), 'hex'),
  situacao            text not null default 'aberta' check (situacao in ('aberta', 'respondida')),
  respostas           jsonb not null default '{}'::jsonb,
  nota                integer,
  plano_gerado        boolean not null default false,
  criado_em           timestamptz not null default now(),
  respondida_em       timestamptz
);

create index on public.avaliacoes (cliente_id);

alter table public.avaliacoes enable row level security;

create policy "avaliações dos meus clientes" on public.avaliacoes
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));

-- Leitura pelo link público: devolve só o necessário para preencher.
create or replace function public.questionario_por_token(p_token text)
returns table (modelo text, titulo text, cliente text, situacao text, respostas jsonb, respondente_nome text)
language sql
stable
security definer
set search_path = public
as $$
  select a.modelo, a.titulo, coalesce(c.nome_fantasia, c.razao_social), a.situacao, a.respostas, a.respondente_nome
  from public.avaliacoes a
  join public.clientes c on c.id = a.cliente_id
  where a.token = p_token
$$;

-- Gravação pelo link público. Depois de enviada, não aceita mais alterações.
create or replace function public.responder_questionario(p_token text, p_respostas jsonb, p_nota integer, p_enviar boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if jsonb_typeof(p_respostas) <> 'object' or length(p_respostas::text) > 100000 then
    raise exception 'Respostas inválidas';
  end if;

  update public.avaliacoes
     set respostas = p_respostas,
         nota = p_nota,
         situacao = case when p_enviar then 'respondida' else situacao end,
         respondida_em = case when p_enviar then now() else respondida_em end
   where token = p_token and situacao = 'aberta';

  if not found then
    raise exception 'Questionário não encontrado ou já enviado';
  end if;
end;
$$;

revoke all on function public.questionario_por_token(text) from public;
revoke all on function public.responder_questionario(text, jsonb, integer, boolean) from public;
grant execute on function public.questionario_por_token(text) to anon, authenticated;
grant execute on function public.responder_questionario(text, jsonb, integer, boolean) to anon, authenticated;
