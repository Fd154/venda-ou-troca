-- 1. Verificação e Criação da Coluna user_id
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'listings' AND column_name = 'user_id') THEN
        ALTER TABLE listings ADD COLUMN user_id UUID REFERENCES auth.users(id);
    END IF;
END $$;

-- 2. Garantir que a coluna user_id seja uma Foreign Key para auth.users(id)
-- (O comando acima já cria com referência, mas se a coluna já existisse sem FK, isso garante)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.table_constraints tc 
        JOIN information_schema.constraint_column_usage ccu ON ccu.constraint_name = tc.constraint_name 
        WHERE tc.table_name = 'listings' AND ccu.column_name = 'user_id'
    ) THEN
        ALTER TABLE listings 
        ADD CONSTRAINT listings_user_id_fkey 
        FOREIGN KEY (user_id) 
        REFERENCES auth.users(id);
    END IF;
END $$;

-- 3. Habilitar RLS
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

-- 4. Remover políticas antigas para evitar conflitos
DROP POLICY IF EXISTS "Anúncios são públicos" ON listings;
DROP POLICY IF EXISTS "Usuários podem criar seus próprios anúncios" ON listings;
DROP POLICY IF EXISTS "Usuários podem atualizar seus próprios anúncios" ON listings;
DROP POLICY IF EXISTS "Usuários podem deletar seus próprios anúncios" ON listings;

-- 5. Criar Novas Políticas de Segurança (RLS)

-- Leitura: Pública para todos
CREATE POLICY "Anúncios são públicos" 
ON listings FOR SELECT 
USING (true);

-- Inserção: Apenas autenticados e com seu próprio user_id
CREATE POLICY "Usuários podem criar seus próprios anúncios" 
ON listings FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Atualização: Apenas o dono do anúncio
CREATE POLICY "Usuários podem atualizar seus próprios anúncios" 
ON listings FOR UPDATE 
USING (auth.uid() = user_id);

-- Deleção: Apenas o dono do anúncio
CREATE POLICY "Usuários podem deletar seus próprios anúncios" 
ON listings FOR DELETE 
USING (auth.uid() = user_id);
