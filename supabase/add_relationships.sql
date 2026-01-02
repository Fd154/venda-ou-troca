-- Adicionar chave estrangeira explícita entre listings.user_id e perfis.id
-- Isso permite fazer joins automáticos com o Supabase: .select('*, perfis(*)')

DO $$
BEGIN
    -- Verifica se a constraint já existe para evitar erro
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.table_constraints 
        WHERE constraint_name = 'listings_user_id_fkey_perfis'
    ) THEN
        -- Como perfis.id e listings.user_id ambos referenciam auth.users, eles são compatíveis.
        -- Adicionamos a FK para permitir o PostgREST resource embedding.
        ALTER TABLE public.listings
        ADD CONSTRAINT listings_user_id_fkey_perfis
        FOREIGN KEY (user_id)
        REFERENCES public.perfis(id);
    END IF;
END $$;
