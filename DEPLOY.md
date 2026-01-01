# Guia de Deploy - Marketplace

## Deploy no Vercel (Recomendado)

### Pré-requisitos
1. Conta no GitHub, GitLab ou Bitbucket
2. Conta no Vercel (gratuita): https://vercel.com

### Passo a Passo

#### 1. Preparar o Repositório
```bash
# Inicializar git (se ainda não fez)
git init
git add .
git commit -m "Initial commit"

# Criar repositório no GitHub e fazer push
git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
git push -u origin main
```

#### 2. Deploy no Vercel

**Opção A: Via Interface Web**
1. Acesse https://vercel.com
2. Faça login com sua conta GitHub/GitLab/Bitbucket
3. Clique em "Add New Project"
4. Importe seu repositório
5. Configure o projeto:
   - Framework Preset: Next.js (detectado automaticamente)
   - Root Directory: `./` (raiz do projeto)
   - Build Command: `npm run build` (automático)
   - Output Directory: `.next` (automático)
6. Clique em "Deploy"
7. Aguarde o build (2-3 minutos)
8. Seu site estará online! 🎉

**Opção B: Via CLI do Vercel**
```bash
# Instalar Vercel CLI globalmente
npm i -g vercel

# Fazer login
vercel login

# Deploy
vercel

# Para produção
vercel --prod
```

#### 3. Configurar Variáveis de Ambiente
No painel do Vercel:
1. Vá em Settings > Environment Variables
2. Adicione as seguintes variáveis (obtidas no painel do Supabase):
   - `NEXT_PUBLIC_SUPABASE_URL`: Sua URL do Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Sua Anon Key do Supabase

#### 4. Configurar Banco de Dados
1. Acesse o painel do Supabase
2. Vá em SQL Editor
3. Execute o script contido no arquivo `supabase_schema.sql` deste projeto.

### Deploy Alternativo: Netlify

1. Acesse https://www.netlify.com
2. Faça login com GitHub
3. Clique em "New site from Git"
4. Conecte seu repositório
5. Configure:
   - Build command: `npm run build`
   - Publish directory: `.next`
6. Deploy!

## URLs Após Deploy

Após o deploy, você receberá uma URL como:
- Vercel: `https://seu-projeto.vercel.app`
- Firebase: `https://seu-projeto.web.app`
- Netlify: `https://seu-projeto.netlify.app`

## Atualizações Futuras

Para atualizar o site:
```bash
git add .
git commit -m "Descrição da atualização"
git push
```

O Vercel/Netlify fará deploy automático! 🚀

## Suporte

Se tiver problemas:
- Vercel Docs: https://vercel.com/docs
- Supabase Docs: https://supabase.com/docs
- Next.js Docs: https://nextjs.org/docs/deployment
