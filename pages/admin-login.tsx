'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';
import { saveAuthState, getStoredAuth } from '../utils/auth';
import Layout from '../components/Layout';

const ADMIN_EMAIL = 'admin@tseller.com.br';

const AdminLoginPage: React.FC = () => {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { err } = router.query as { err?: string };

  useEffect(() => {
    if (err === 'unauthorized') {
      setError('Usuário não autorizado. Entre com a conta do administrador.');
    }

    // Verificar se já está autenticado
    const checkAuth = async () => {
      if (getStoredAuth()) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && session.user.email === ADMIN_EMAIL) {
          router.push('/listings');
        }
      }
    };
    checkAuth();
  }, [err, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: ADMIN_EMAIL,
        password: password,
      });

      if (error) throw error;
      if (!data.user) throw new Error('Erro ao obter usuário');

      if (data.user.email !== ADMIN_EMAIL) {
        setError('Usuário não autorizado.');
        await supabase.auth.signOut();
        return;
      }

      // Salvar estado de autenticação
      saveAuthState(data.user);

      router.push('/listings');
    } catch (err: any) {
      console.error('Erro ao fazer login:', err);
      setError('Senha incorreta ou erro ao fazer login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div
        style={{
          maxWidth: 420,
          margin: '40px auto',
          padding: 24,
          borderRadius: 12,
          border: '1px solid var(--border-color)',
          backgroundColor: 'var(--bg-secondary)',
        }}
      >
        <h1
          style={{
            fontSize: 22,
            fontWeight: 700,
            marginBottom: 8,
            color: 'var(--text-primary)',
          }}
        >
          Login do administrador
        </h1>
        <p
          style={{
            fontSize: 14,
            color: 'var(--text-secondary)',
            marginBottom: 16,
          }}
        >
          Acesse o painel da loja para gerenciar anúncios e conversar com clientes.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label
              htmlFor="email"
              style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}
            >
              E-mail
            </label>
            <input
              id="email"
              type="email"
              value={ADMIN_EMAIL}
              disabled
              style={{
                padding: '10px 12px',
                borderRadius: 6,
                border: '1px solid var(--border-color)',
                fontSize: 14,
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-secondary)',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label
              htmlFor="password"
              style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}
            >
              Senha
            </label>
            <input
              id="password"
              type="password"
              placeholder="Sua senha de administrador"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                padding: '10px 12px',
                borderRadius: 6,
                border: '1px solid var(--border-color)',
                fontSize: 14,
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {error && (
            <div
              style={{
                padding: 10,
                borderRadius: 6,
                backgroundColor: '#fee2e2',
                color: '#dc2626',
                fontSize: 13,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 8,
              padding: '12px',
              borderRadius: 6,
              border: 'none',
              backgroundColor: 'var(--accent-color)',
              color: 'white',
              fontSize: 14,
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
          <p style={{ marginTop: 12, fontSize: 12, color: 'var(--text-secondary)' }}>
            Dica: Defina a senha no Supabase Authentication para o e-mail {ADMIN_EMAIL}.
          </p>
        </form>
      </div>
    </Layout>
  );
};

export default AdminLoginPage;
