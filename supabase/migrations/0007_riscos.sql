-- =====================================================================
-- Gestão de riscos à privacidade (art. 50, § 2º, I, d): tratamento dos riscos
-- analisados no registro das operações e riscos avulsos, com risco residual e
-- decisão da diretoria sobre risco residual acima de baixo.
-- =====================================================================

create table public.riscos (
  id                      uuid primary key default gen_random_uuid(),
  cliente_id              uuid not null references public.clientes (id) on delete cascade,
  origem                  text not null check (origem in ('processo', 'compartilhamento', 'sistema', 'fornecedor', 'avulso')),
  origem_id               uuid,
  -- usados só pelos riscos avulsos (os demais ficam no registro de origem)
  titulo                  text,
  area                    text,
  risco_descricao         text,
  impacto                 smallint check (impacto between 1 and 5),
  probabilidade           smallint check (probabilidade between 1 and 5),
  acao_controle           text,
  acao_prazo              date,
  acao_responsavel        text,
  -- tratamento
  resposta                text check (resposta in ('mitigar', 'aceitar', 'transferir', 'evitar')),
  residual_impacto        smallint check (residual_impacto between 1 and 5),
  residual_probabilidade  smallint check (residual_probabilidade between 1 and 5),
  justificativa           text,
  decisao                 text check (decisao in ('aceito', 'rejeitado')),
  decidido_por            text,
  decidido_em             date,
  observacao_decisao      text,
  acao_id                 uuid references public.acoes (id) on delete set null,
  atualizado_em           timestamptz not null default now(),
  unique (cliente_id, origem, origem_id)
);

create index riscos_cliente_idx on public.riscos (cliente_id);

alter table public.riscos enable row level security;

create policy "riscos dos meus clientes" on public.riscos
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));
