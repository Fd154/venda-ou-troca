-- CORREÇÃO DE ERRO DE CHAVE ESTRANGEIRA (FOREIGN KEY)

-- O erro aconteceu porque existem anúncios no banco com um 'user_id' que não existe na tabela 'perfis'.
-- São "anúncios fantasmas" ou órfãos. Para criar o vínculo, precisamos removê-los primeiro.

-- 1. Remover anúncios órfãos (user_id que não está em perfis)
DELETE FROM listings 
WHERE user_id NOT IN (SELECT id FROM perfis);

-- 2. Agora sim, criar o vínculo (Foreign Key)
-- Se a constraint já existir parcialmente, removemos para recriar limpo
ALTER TABLE listings DROP CONSTRAINT IF EXISTS listings_user_id_fkey_perfis;

ALTER TABLE listings 
ADD CONSTRAINT listings_user_id_fkey_perfis 
FOREIGN KEY (user_id) 
REFERENCES perfis(id);

-- 3. Garantir permissões de leitura pública (Reforço)
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

-- Remove políticas antigas para evitar conflito
DROP POLICY IF EXISTS "Qualquer pessoa pode ver anúncios" ON listings;
DROP POLICY IF EXISTS "Anúncios são públicos" ON listings;

-- Cria a política correta
CREATE POLICY "Qualquer pessoa pode ver anúncios" 
ON listings FOR SELECT 
USING (true);
