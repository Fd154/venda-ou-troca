-- 1. Garantir que 'perfis' tenha as colunas de nome
-- O usuário pediu para priorizar full_name ou display_name se existirem.
ALTER TABLE public.perfis 
ADD COLUMN IF NOT EXISTS full_name TEXT,
ADD COLUMN IF NOT EXISTS display_name TEXT;

-- 2. Atualizar cache do schema
NOTIFY pgrst, 'reload schema';
