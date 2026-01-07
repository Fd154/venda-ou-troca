-- GARANTIR ACESSO PÚBLICO AOS ANÚNCIOS (TABELA listings)
-- 1. Habilitar RLS
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

-- 2. Remover política antiga se existir
DROP POLICY IF EXISTS "Anúncios são públicos" ON listings;
DROP POLICY IF EXISTS "Qualquer pessoa pode ver anúncios" ON listings;

-- 3. Criar política de leitura pública irrestrita
CREATE POLICY "Qualquer pessoa pode ver anúncios" 
ON listings FOR SELECT 
USING (true);

-- 4. Garantir relacionamento com perfis
-- Se esta constraint já existir, o comando abaixo pode falhar, mas não tem problema.
-- O importante é que a foreign key exista para o join funcionar.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.table_constraints 
        WHERE constraint_name = 'listings_user_id_fkey_perfis'
    ) THEN
        ALTER TABLE listings 
        ADD CONSTRAINT listings_user_id_fkey_perfis 
        FOREIGN KEY (user_id) 
        REFERENCES perfis(id);
    END IF;
END $$;
