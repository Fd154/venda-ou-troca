-- Garantir que a tabela perfis tenha as colunas necessárias
ALTER TABLE public.perfis 
ADD COLUMN IF NOT EXISTS nome_loja TEXT, 
ADD COLUMN IF NOT EXISTS username TEXT, 
ADD COLUMN IF NOT EXISTS display_name TEXT;

-- Garantir que username seja único se não for
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM pg_constraint 
        WHERE conname = 'perfis_username_key'
    ) THEN
        ALTER TABLE public.perfis ADD CONSTRAINT perfis_username_key UNIQUE (username);
    END IF;
END $$;

-- Atualizar cache do PostgREST (Supabase API)
NOTIFY pgrst, 'reload schema';
