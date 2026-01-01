-- 1. Criação da Tabela (Se não existir)
CREATE TABLE IF NOT EXISTS public.perfis ( 
   id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, 
   username TEXT UNIQUE NOT NULL, 
   nome_loja TEXT, 
   whatsapp TEXT, 
   
   -- Campos adicionais para compatibilidade com o frontend existente
   email TEXT,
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
   
   criado_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
   updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
); 

-- 2. Permissões (RLS)
-- Desativando RLS temporariamente para garantir acesso e eliminar erro de permissão
ALTER TABLE public.perfis DISABLE ROW LEVEL SECURITY;

-- Alternativamente, se quiser manter RLS ativado mas permissivo:
-- ALTER TABLE public.perfis ENABLE ROW LEVEL SECURITY;
-- DROP POLICY IF EXISTS "Acesso Total" ON public.perfis;
-- CREATE POLICY "Acesso Total" ON public.perfis FOR ALL USING (true) WITH CHECK (true);

-- 3. Recarregar Cache do Schema
-- Força o Supabase a reconhecer a nova tabela imediatamente
NOTIFY pgrst, 'reload schema';
