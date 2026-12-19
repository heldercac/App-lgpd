-- =====================================================================
-- Incidentes de segurança (art. 48) e não conformidades (art. 50) tratados
-- em 6 fases, com triagem do encarregado, avaliação de risco ou dano relevante
-- (Res. CD/ANPD nº 15/2024) e relato público pelo portal.
-- =====================================================================

alter table public.incidentes
  add column if not exists tipo                     text check (tipo in ('incidente', 'nao_conformidade')),
  add column if not exists fases                    jsonb not null default '{}'::jsonb,
  add column if not exists categoria                text,
  add column if not exists area                     text,
  add column if not exists relatado_por             text,
  add column if not exists relatado_contato         text,
  add column if not exists risco_relevante          boolean,
  add column if not exists comunicado_anpd_em       date,
  add column if not exists comunicado_titulares_em  date,
  add column if not exists acao_ids                 uuid[] not null default '{}',
  add column if not exists encerrado_em             timestamptz,
  add column if not exists nao_aplicavel            boolean not null default false;

-- Os registros anteriores eram todos incidentes
update public.incidentes set tipo = 'incidente' where tipo is null;

-- Relato público de ocorrência pelo portal (qualquer colaborador, operador, cliente ou terceiro)
create or replace function public.relatar_ocorrencia(p_slug text, p_nome text, p_contato text, p_titulo text, p_descricao text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cliente uuid;
  v_id uuid;
begin
  select id into v_cliente from public.clientes where slug = p_slug and situacao <> 'pausado';
  if v_cliente is null then
    raise exception 'Portal não encontrado';
  end if;
  if coalesce(trim(p_titulo), '') = '' then
    raise exception 'Descreva a ocorrência';
  end if;
  insert into public.incidentes (cliente_id, titulo, descricao, detectado_em, gravidade, relatado_por, relatado_contato, tipo)
  values (v_cliente, left(trim(p_titulo), 300), left(p_descricao, 5000), now(), 'media',
          nullif(left(trim(p_nome), 200), ''), nullif(left(trim(p_contato), 200), ''), null)
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.relatar_ocorrencia(text, text, text, text, text) from public;
grant execute on function public.relatar_ocorrencia(text, text, text, text, text) to anon, authenticated;
