# Venda ou Troca - Marketplace

Bem-vindo ao repositório do **Venda ou Troca**, uma plataforma de marketplace moderna e segura onde usuários podem criar seus próprios catálogos de vendas.

## 🚀 Sobre o Projeto

O sistema funciona como um marketplace híbrido (estilo OLX/Facebook Marketplace), mas com um diferencial importante: **cada vendedor possui sua própria "loja" virtual.**

### Funcionalidades Principais:

*   **Catálogo Personalizado:** Cada usuário tem um link exclusivo (`/username`) para compartilhar seus produtos.
*   **Gestão de Anúncios:** Painel completo para criar, editar e gerenciar classificados.
*   **Segurança:** Autenticação via Supabase, com proteção de rotas e isolamento de dados (RLS).
*   **Comunicação:** Integração direta com WhatsApp para negociações.
*   **Insights:** Dashboard com métricas de visualizações e cliques.

## 🛠️ Tecnologias Utilizadas

*   **Frontend:** [Next.js](https://nextjs.org/) (React)
*   **Estilização:** CSS Modules (Responsivo e Dark Mode)
*   **Banco de Dados & Auth:** [Supabase](https://supabase.com/)
*   **Deploy:** [Vercel](https://vercel.com/)

## 📦 Como Rodar Localmente

1.  Clone o repositório:
    ```bash
    git clone https://github.com/SEU-USUARIO/venda-ou-troca.git
    ```
2.  Instale as dependências:
    ```bash
    npm install
    ```
3.  Configure as variáveis de ambiente:
    Crie um arquivo `.env.local` na raiz do projeto com as chaves do seu projeto Supabase:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=sua_url_do_supabase
    NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima
    ```
4.  Execute o servidor de desenvolvimento:
    ```bash
    npm run dev
    ```
5.  Acesse `http://localhost:3000`.

## 🔒 Variáveis de Ambiente (Produção)

Para o deploy na Vercel, certifique-se de configurar as seguintes variáveis:

*   `NEXT_PUBLIC_SUPABASE_URL`: URL da API do seu projeto Supabase.
*   `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Chave pública (anon) do Supabase.
*   `NEXT_PUBLIC_CLIENT_HOST`: (Opcional) Host do cliente para lógica de domínio.

## 🤝 Contribuição

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues ou enviar pull requests.

---
Desenvolvido com foco em segurança e usabilidade.
