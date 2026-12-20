-- =====================================================================
-- Papel de cada terceiro cadastrado: operador (art. 5º, VII), outro controlador
-- (art. 5º, VI; uso compartilhado, art. 5º, XVI) ou controlador conjunto (art. 42, § 1º, II).
-- As datas de envio e assinatura passam a valer para o instrumento de cada papel.
-- =====================================================================

alter table public.fornecedores
  add column if not exists papel text not null default 'operador'
  check (papel in ('operador', 'controlador', 'controlador_conjunto'));
