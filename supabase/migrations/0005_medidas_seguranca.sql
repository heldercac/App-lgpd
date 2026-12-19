-- =====================================================================
-- Medidas de segurança dos sistemas (art. 46), avaliadas pelos controles
-- do Anexo A da ISO/IEC 27001:2022 como referência técnica.
-- Formato: { "5.1": { "situacao": "atende" | "parcial" | "nao" | "na" | null, "descricao": "..." } }
-- =====================================================================

alter table public.sistemas
  add column if not exists controles jsonb not null default '{}'::jsonb;
