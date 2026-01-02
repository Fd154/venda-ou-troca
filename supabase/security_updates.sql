-- Habilitar RLS nas tabelas
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perfis ENABLE ROW LEVEL SECURITY;

-- Remover políticas antigas para evitar conflitos
DROP POLICY IF EXISTS "Public listings are viewable by everyone" ON public.listings;
DROP POLICY IF EXISTS "Authenticated users can insert listings" ON public.listings;
DROP POLICY IF EXISTS "Authenticated users can update listings" ON public.listings;
DROP POLICY IF EXISTS "Authenticated users can delete listings" ON public.listings;

DROP POLICY IF EXISTS "Perfis são públicos" ON public.perfis;
DROP POLICY IF EXISTS "Usuários podem criar seu próprio perfil" ON public.perfis;
DROP POLICY IF EXISTS "Usuários podem editar seu próprio perfil" ON public.perfis;
DROP POLICY IF EXISTS "Usuários podem deletar seu próprio perfil" ON public.perfis;

-- Garantir que user_id existe na tabela listings (caso não exista, adicionar)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'listings' AND column_name = 'user_id') THEN
        ALTER TABLE public.listings ADD COLUMN user_id UUID REFERENCES auth.users(id);
    END IF;
END $$;

-- Políticas para Listings (anuncios)
-- SELECT: Público
CREATE POLICY "Anúncios são públicos" 
ON public.listings FOR SELECT 
USING (true);

-- INSERT: Apenas se auth.uid() == user_id
CREATE POLICY "Usuários podem criar seus próprios anúncios" 
ON public.listings FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- UPDATE: Apenas se auth.uid() == user_id
CREATE POLICY "Usuários podem atualizar seus próprios anúncios" 
ON public.listings FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- DELETE: Apenas se auth.uid() == user_id
CREATE POLICY "Usuários podem deletar seus próprios anúncios" 
ON public.listings FOR DELETE 
USING (auth.uid() = user_id);


-- Políticas para Perfis
-- SELECT: Público
CREATE POLICY "Perfis são públicos" 
ON public.perfis FOR SELECT 
USING (true);

-- INSERT: Apenas se auth.uid() == id
CREATE POLICY "Usuários podem criar seu próprio perfil" 
ON public.perfis FOR INSERT 
WITH CHECK (auth.uid() = id);

-- UPDATE: Apenas se auth.uid() == id
CREATE POLICY "Usuários podem editar seu próprio perfil" 
ON public.perfis FOR UPDATE 
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- DELETE: Apenas se auth.uid() == id
CREATE POLICY "Usuários podem deletar seu próprio perfil" 
ON public.perfis FOR DELETE 
USING (auth.uid() = id);
