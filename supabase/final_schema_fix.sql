-- 1. Criar ou Atualizar tabela 'anuncios'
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

-- 2. Adicionar colunas faltantes na tabela 'perfis' para evitar erro 406
ALTER TABLE public.perfis 
ADD COLUMN IF NOT EXISTS nome_loja TEXT,
ADD COLUMN IF NOT EXISTS username TEXT,
ADD COLUMN IF NOT EXISTS display_name TEXT;

-- 3. Habilitar RLS em 'anuncios'
ALTER TABLE public.anuncios ENABLE ROW LEVEL SECURITY;

-- 4. Definir Políticas de Segurança (RLS) para 'anuncios'
-- Leitura pública
DROP POLICY IF EXISTS "Anuncios são públicos" ON public.anuncios;
CREATE POLICY "Anuncios são públicos" ON public.anuncios FOR SELECT USING (true);

-- Inserção apenas para o próprio usuário
DROP POLICY IF EXISTS "Usuários podem criar seus próprios anúncios" ON public.anuncios;
CREATE POLICY "Usuários podem criar seus próprios anúncios" ON public.anuncios FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Atualização apenas para o próprio usuário
DROP POLICY IF EXISTS "Usuários podem atualizar seus próprios anúncios" ON public.anuncios;
CREATE POLICY "Usuários podem atualizar seus próprios anúncios" ON public.anuncios FOR UPDATE USING (auth.uid() = user_id);

-- Deleção apenas para o próprio usuário
DROP POLICY IF EXISTS "Usuários podem deletar seus próprios anúncios" ON public.anuncios;
CREATE POLICY "Usuários podem deletar seus próprios anúncios" ON public.anuncios FOR DELETE USING (auth.uid() = user_id);

-- 5. Trigger para atualizar updated_at automaticamente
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

-- 6. Garantir permissões para os roles do Supabase
GRANT ALL ON TABLE public.anuncios TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.perfis TO anon, authenticated, service_role;

-- 7. Remover restrições UNIQUE extras que possam causar erro 409 (exceto a PK)
-- Nota: Isso é uma tentativa genérica. O ideal é saber o nome exato da constraint.
-- Abaixo removemos constraints únicas de 'titulo' ou 'user_id' se existirem por engano.
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'anuncios_titulo_key') THEN
        ALTER TABLE public.anuncios DROP CONSTRAINT anuncios_titulo_key;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'anuncios_user_id_key') THEN
        ALTER TABLE public.anuncios DROP CONSTRAINT anuncios_user_id_key;
    END IF;
END $$;

-- 8. Recarregar o cache do schema do Supabase para reconhecer as mudanças
NOTIFY pgrst, 'reload schema';
