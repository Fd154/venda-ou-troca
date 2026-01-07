-- Habilitar RLS nas tabelas
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE perfis ENABLE ROW LEVEL SECURITY;

-- Remover políticas existentes para evitar duplicidade (opcional, mas seguro)
DROP POLICY IF EXISTS "Anúncios são públicos" ON listings;
DROP POLICY IF EXISTS "Usuários podem criar seus próprios anúncios" ON listings;
DROP POLICY IF EXISTS "Usuários podem atualizar seus próprios anúncios" ON listings;
DROP POLICY IF EXISTS "Usuários podem deletar seus próprios anúncios" ON listings;
DROP POLICY IF EXISTS "Perfis são públicos" ON perfis;
DROP POLICY IF EXISTS "Usuários podem atualizar seu próprio perfil" ON perfis;

-- Política para listings (anuncios)
-- Permitir leitura para todos (público)
CREATE POLICY "Anúncios são públicos" 
ON listings FOR SELECT 
USING (true);

-- Permitir inserir apenas se o user_id for o mesmo do usuário logado
CREATE POLICY "Usuários podem criar seus próprios anúncios" 
ON listings FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Permitir atualizar apenas se o user_id for o mesmo do usuário logado
CREATE POLICY "Usuários podem atualizar seus próprios anúncios" 
ON listings FOR UPDATE 
USING (auth.uid() = user_id);

-- Permitir deletar apenas se o user_id for o mesmo do usuário logado
CREATE POLICY "Usuários podem deletar seus próprios anúncios" 
ON listings FOR DELETE 
USING (auth.uid() = user_id);

-- Política para perfis
-- Permitir leitura para todos
CREATE POLICY "Perfis são públicos" 
ON perfis FOR SELECT 
USING (true);

-- Permitir atualização apenas pelo dono do perfil
CREATE POLICY "Usuários podem atualizar seu próprio perfil" 
ON perfis FOR UPDATE 
USING (auth.uid() = id);

-- Adicionar Foreign Key para permitir Joins (se ainda não existir)
-- Isso é necessário para as queries: .select('*, perfis(...)')
-- Nota: Pode falhar se já existir, então idealmente rodar apenas se necessário.
-- Mas como SQL direto, deixamos aqui para execução manual no painel do Supabase.
ALTER TABLE listings 
ADD CONSTRAINT listings_user_id_fkey_perfis 
FOREIGN KEY (user_id) 
REFERENCES perfis(id);
