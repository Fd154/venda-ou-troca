-- Remover restrições UNIQUE indesejadas na tabela listings
DO $$
DECLARE
    r RECORD;
BEGIN
    -- Loop para encontrar e remover constraints UNIQUE que não sejam a Primary Key
    -- Ignoramos constraints que terminam em _pkey ou que são chaves primárias
    FOR r IN 
        SELECT conname 
        FROM pg_constraint 
        WHERE conrelid = 'listings'::regclass 
        AND contype = 'u'  -- 'u' significa UNIQUE
    LOOP
        EXECUTE 'ALTER TABLE listings DROP CONSTRAINT ' || quote_ident(r.conname);
    END LOOP;
END $$;

-- Garantir que user_id não é único (embora o loop acima deva ter cuidado disso se houver constraint explícita)
-- Verificar índices únicos também é uma boa prática
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN 
        SELECT indexname 
        FROM pg_indexes 
        WHERE tablename = 'listings' 
        AND indexdef LIKE '%UNIQUE%'
        AND indexname NOT LIKE '%pkey'
    LOOP
        EXECUTE 'DROP INDEX ' || quote_ident(r.indexname);
    END LOOP;
END $$;

-- Reforçar permissões (Grant) caso seja um problema de acesso ao schema public
GRANT ALL ON TABLE listings TO anon, authenticated, service_role;
GRANT ALL ON SEQUENCE listings_id_seq TO anon, authenticated, service_role; -- Se usar serial/sequence

-- Nota sobre erro 406:
-- O erro 406 Not Acceptable geralmente ocorre quando o header Accept não bate com o retorno.
-- No Supabase, isso pode acontecer se o RLS bloquear o SELECT do retorno após o INSERT.
-- Garantimos que a política de SELECT seja permissiva para o próprio usuário (que acabamos de adicionar no fix anterior).
