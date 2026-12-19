-- =====================================================================
-- Gestão de operadores (arts. 39 e 42): avaliação por questionário,
-- reavaliação periódica e controle do aditivo contratual de proteção de dados.
-- =====================================================================

-- Avaliação de operador usa o mesmo mecanismo de questionários
alter table public.avaliacoes
  add column if not exists fornecedor_id uuid references public.fornecedores (id) on delete cascade;

create index if not exists avaliacoes_fornecedor_idx on public.avaliacoes (fornecedor_id);

-- O operador precisa pertencer ao mesmo cliente da avaliação
create or replace function public.avaliacao_operador_do_cliente()
returns trigger
language plpgsql
as $$
begin
  if new.fornecedor_id is not null and not exists (
    select 1 from public.fornecedores f where f.id = new.fornecedor_id and f.cliente_id = new.cliente_id
  ) then
    raise exception 'Operador não pertence a este cliente';
  end if;
  return new;
end;
$$;

drop trigger if exists avaliacao_operador_do_cliente on public.avaliacoes;
create trigger avaliacao_operador_do_cliente
  before insert or update of fornecedor_id, cliente_id on public.avaliacoes
  for each row execute function public.avaliacao_operador_do_cliente();

-- Aditivo contratual
alter table public.fornecedores
  add column if not exists aditivo_enviado_em  date,
  add column if not exists aditivo_assinado_em date;
