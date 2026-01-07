-- Adicionar coluna 'details' na tabela listings se não existir
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'listings' AND column_name = 'details') THEN
        ALTER TABLE listings ADD COLUMN details TEXT;
    END IF;
END $$;
