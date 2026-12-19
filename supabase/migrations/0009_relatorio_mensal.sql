-- =====================================================================
-- Relatório mensal do encarregado: comentários e próximos passos de cada mês,
-- e data de conclusão das ações do plano (para contar o que foi feito no mês).
-- =====================================================================

alter table public.acoes add column if not exists concluida_em timestamptz;
-- Ações já concluídas antes desta migração ficam sem data exata de conclusão
update public.acoes set concluida_em = criado_em where situacao = 'concluida' and concluida_em is null;

create table public.relatorios_mensais (
  id               uuid primary key default gen_random_uuid(),
  cliente_id       uuid not null references public.clientes (id) on delete cascade,
  mes              text not null check (mes ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  comentarios      text,
  proximos_passos  text,
  emitido_em       timestamptz,
  emitido_por      text,
  atualizado_em    timestamptz not null default now(),
  unique (cliente_id, mes)
);

alter table public.relatorios_mensais enable row level security;

create policy "relatórios dos meus clientes" on public.relatorios_mensais
  for all using (public.cliente_da_minha_organizacao(cliente_id))
  with check (public.cliente_da_minha_organizacao(cliente_id));
