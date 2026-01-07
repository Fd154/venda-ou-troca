-- Criar tabela 'anuncios' se não existir
CREATE TABLE IF NOT EXISTS public.anuncios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo TEXT NOT NULL,
    preco NUMERIC NOT NULL,
    status TEXT NOT NULL DEFAULT 'Novo',
    marca TEXT NOT NULL,
    descricao TEXT NOT NULL,
    imagem_url TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE public.anuncios ENABLE ROW LEVEL SECURITY;

-- Políticas de Segurança (RLS)
DROP POLICY IF EXISTS "Anuncios são públicos" ON public.anuncios;
CREATE POLICY "Anuncios são públicos" 
ON public.anuncios FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Usuários podem criar seus próprios anúncios" ON public.anuncios;
CREATE POLICY "Usuários podem criar seus próprios anúncios" 
ON public.anuncios FOR INSERT 
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários podem atualizar seus próprios anúncios" ON public.anuncios;
CREATE POLICY "Usuários podem atualizar seus próprios anúncios" 
ON public.anuncios FOR UPDATE 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários podem deletar seus próprios anúncios" ON public.anuncios;
CREATE POLICY "Usuários podem deletar seus próprios anúncios" 
ON public.anuncios FOR DELETE 
USING (auth.uid() = user_id);

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION update_anuncios_updated_at()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_anuncios_timestamp ON public.anuncios;
CREATE TRIGGER update_anuncios_timestamp
BEFORE UPDATE ON public.anuncios
FOR EACH ROW
EXECUTE PROCEDURE update_anuncios_updated_at();

-- Garantir permissões
GRANT ALL ON TABLE public.anuncios TO anon, authenticated, service_role;
