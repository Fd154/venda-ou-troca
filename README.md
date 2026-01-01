# Marketplace

Marketplace similar ao Facebook Marketplace com tema escuro e integração com Supabase.

## Funcionalidades

- 🎨 Tema escuro moderno
- 📱 Interface responsiva
- ⚡ Integração com Supabase (PostgreSQL)
- 📊 Dashboard do vendedor
- 📦 Gerenciamento de classificados
- 📈 Estatísticas de vendas
- 💬 Indicador de conversas
- ⭐ Sistema de avaliações

## Instalação

1. Instale as dependências:
```bash
npm install
```

2. Configure o Supabase:
   - Crie um projeto no [Supabase](https://supabase.com)
   - Renomeie o arquivo `.env.example` para `.env.local` e preencha com suas credenciais:
     ```
     NEXT_PUBLIC_SUPABASE_URL=sua_url_do_supabase
     NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima
     ```

3. Configure o Banco de Dados:
   - Execute o script SQL disponível em `supabase_schema.sql` no Editor SQL do Supabase para criar as tabelas e políticas de segurança.

4. Execute o servidor de desenvolvimento:
```bash
npm run dev
```

5. Abra [http://localhost:3000](http://localhost:3000) no navegador.

6. Clique no botão "Inicializar dados de exemplo" (canto inferior direito) para adicionar dados de teste.

## Deploy

Para colocar o site online, veja o guia completo em [DEPLOY_QUICK.md](./DEPLOY_QUICK.md)

**Deploy rápido no Vercel:**
1. Crie um repositório no GitHub e faça push do código
2. Acesse https://vercel.com e faça login com GitHub
3. Clique em "Add New Project" e selecione seu repositório
4. Clique em "Deploy" e aguarde 2-3 minutos
5. Pronto! Seu site estará online! 🚀

## Estrutura do Banco de Dados

O esquema do banco de dados está definido no arquivo `supabase_schema.sql`.

## Tecnologias

- Next.js 14
- React 18
- TypeScript
- Supabase (PostgreSQL)
- CSS Modules

## Estrutura do Projeto

```
marketplace/
├── components/          # Componentes React
│   ├── Dashboard.tsx   # Dashboard principal
│   ├── Layout.tsx      # Layout com sidebar
│   ├── Sidebar.tsx     # Barra lateral de navegação
│   ├── ProductCard.tsx # Card de produto
│   └── ProductListings.tsx # Lista de produtos
├── lib/                # Configuração do Supabase
│   └── supabaseClient.ts
├── pages/              # Páginas Next.js
│   ├── _app.tsx
│   └── index.tsx
├── styles/             # Estilos CSS Modules
└── utils/              # Utilitários
    └── initSampleData.ts
```
