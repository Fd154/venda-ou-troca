-- 1. Garantir que a tabela 'listings' tenha as colunas em Português (Padronização)
-- Isso permite que o código use titulo, preco, etc. mesmo na tabela listings.
ALTER TABLE public.listings 
ADD COLUMN IF NOT EXISTS titulo TEXT,
ADD COLUMN IF NOT EXISTS preco NUMERIC,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Novo',
ADD COLUMN IF NOT EXISTS marca TEXT,
ADD COLUMN IF NOT EXISTS descricao TEXT,
ADD COLUMN IF NOT EXISTS imagem_url TEXT;

-- 2. Garantir colunas em 'perfis' (sem display_name, pois causa 406 se não existir, e vamos remover do código)
ALTER TABLE public.perfis 
ADD COLUMN IF NOT EXISTS nome_loja TEXT,
ADD COLUMN IF NOT EXISTS username TEXT;

-- 3. Vínculo entre listings e perfis (Explicitamente solicitado)
-- Remove constraint anterior se existir (ex: apontando para auth.users apenas) para garantir o link com perfis
DO $$
BEGIN
  -- Tenta remover constraint antiga se houver conflito de nome ou lógica
  -- ALTER TABLE public.listings DROP CONSTRAINT IF EXISTS listings_user_id_fkey;
  
  -- Adiciona FK apontando para perfis(id) se não existir
  -- Isso permite o join: .select('*, perfis(...)')
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'listings_user_id_fkey_perfis'
  ) THEN
    ALTER TABLE public.listings
    ADD CONSTRAINT listings_user_id_fkey_perfis
    FOREIGN KEY (user_id) REFERENCES public.perfis(id);
  END IF;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Erro ao ajustar FK, verifique se perfis(id) é compatível.';
END $$;

-- 4. Políticas de Segurança (RLS) para listings
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Listings are public" ON public.listings;
CREATE POLICY "Listings are public" ON public.listings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert their own listings" ON public.listings;
CREATE POLICY "Users can insert their own listings" ON public.listings FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own listings" ON public.listings;
CREATE POLICY "Users can update their own listings" ON public.listings FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own listings" ON public.listings;
CREATE POLICY "Users can delete their own listings" ON public.listings FOR DELETE USING (auth.uid() = user_id);

-- 5. Atualizar cache do schema
NOTIFY pgrst, 'reload schema';
