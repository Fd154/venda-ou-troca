-- Criação da tabela perfis
CREATE TABLE IF NOT EXISTS public.perfis (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  nome_loja TEXT,
  whatsapp TEXT,
  email TEXT,
  
  -- Campos adicionais para compatibilidade com o sistema atual
  description TEXT,
  display_name TEXT,
  contact TEXT,
  phone TEXT,
  address TEXT,
  photo_url TEXT,
  facebook_url TEXT,
  instagram_url TEXT,
  whatsapp_url TEXT,
  catalog_message TEXT,
  explore_title TEXT DEFAULT 'Explorar o Marketplace',
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS (Row Level Security)
ALTER TABLE public.perfis ENABLE ROW LEVEL SECURITY;

-- Política de INSERT: O usuário pode inserir apenas se o id for igual ao seu auth.uid()
DROP POLICY IF EXISTS "Usuários podem criar seu próprio perfil" ON public.perfis;
CREATE POLICY "Usuários podem criar seu próprio perfil" 
ON public.perfis 
FOR INSERT 
WITH CHECK (auth.uid() = id);

-- Política de SELECT: Qualquer pessoa pode ler (público)
DROP POLICY IF EXISTS "Perfis são públicos" ON public.perfis;
CREATE POLICY "Perfis são públicos" 
ON public.perfis 
FOR SELECT 
USING (true);

-- Política de UPDATE: Apenas o dono do perfil pode editar
DROP POLICY IF EXISTS "Usuários podem editar seu próprio perfil" ON public.perfis;
CREATE POLICY "Usuários podem editar seu próprio perfil" 
ON public.perfis 
FOR UPDATE 
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Política de DELETE: Usuários podem deletar seu próprio perfil
DROP POLICY IF EXISTS "Usuários podem deletar seu próprio perfil" ON public.perfis;
CREATE POLICY "Usuários podem deletar seu próprio perfil" 
ON public.perfis 
FOR DELETE 
USING (auth.uid() = id);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_perfis_updated_at ON public.perfis;

CREATE TRIGGER update_perfis_updated_at
BEFORE UPDATE ON public.perfis
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();
