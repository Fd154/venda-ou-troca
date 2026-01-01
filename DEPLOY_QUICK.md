# 🚀 Deploy Rápido - Marketplace

## Método Mais Rápido: Vercel (5 minutos)

### Passo 1: Preparar o Código no GitHub

1. Crie um repositório no GitHub (se ainda não tiver)
2. No terminal, execute:

```bash
git init
git add .
git commit -m "Marketplace pronto para deploy"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/SEU_REPO.git
git push -u origin main
```

### Passo 2: Deploy no Vercel

1. **Acesse**: https://vercel.com
2. **Clique em**: "Sign Up" (use sua conta GitHub)
3. **Clique em**: "Add New Project"
4. **Selecione**: Seu repositório do GitHub
5. **Configure** (geralmente já vem configurado):
   - Framework: Next.js ✅
   - Build Command: `npm run build` ✅
   - Output Directory: `.next` ✅
6. **Clique em**: "Deploy"
7. **Aguarde**: 2-3 minutos
8. **Pronto!** 🎉 Seu site estará online!

### Passo 3: Configurar Supabase (Importante!)

1. **Acesse**: https://supabase.com/dashboard
2. **Crie um projeto**
3. **Obtenha as credenciais**: URL e Anon Key (em Project Settings > API)
4. **No Vercel**:
   - Vá em Settings > Environment Variables
   - Adicione `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. **No Supabase SQL Editor**:
   - Execute o script do arquivo `supabase_schema.sql`

## ✅ Pronto!

Seu marketplace estará online em uma URL como:
- `https://seu-projeto.vercel.app`

## 🔄 Atualizações Futuras

Sempre que você fizer `git push`, o Vercel fará deploy automático!

## 📱 Acessar o Site

Depois do deploy, você pode:
- Compartilhar a URL com qualquer pessoa
- Acessar de qualquer dispositivo
- O site estará sempre atualizado

## 🆘 Problemas?

- Verifique se as variáveis de ambiente do Supabase estão configuradas corretamente
- Verifique os logs no painel do Vercel
- Certifique-se de que as políticas de segurança (RLS) do Supabase permitem as operações necessárias
