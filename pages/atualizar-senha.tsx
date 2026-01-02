import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';
import Layout from '../components/Layout';
import Head from 'next/head';
import styles from '../styles/LoginPage.module.css';
import { FiLock, FiCheckCircle } from 'react-icons/fi';

export default function AtualizarSenhaPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check if user is authenticated (via the recovery link)
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        // If no session, it might be an invalid or expired link, or user just navigated here directly
        // But for update password flow via email link, Supabase logs the user in automatically.
        // If not logged in, we might want to redirect or show error, but let's wait to see if session is established.
      }
    });
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({ password });

      if (error) throw error;

      setMessage('Senha alterada com sucesso!');
      
      // Redirect after a short delay
      setTimeout(() => {
        router.push('/login');
      }, 2000);

    } catch (err: any) {
      console.error('Erro ao atualizar senha:', err);
      // Translate common errors
      if (err.message.includes('password')) {
        setError('Erro na senha. Tente uma senha mais forte.');
      } else if (err.message.includes('expired')) {
        setError('O link expirou. Solicite uma nova recuperação de senha.');
      } else {
        setError('Erro ao atualizar senha. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Head>
        <title>Nova Senha - Venda ou Troca</title>
      </Head>
      <div className={styles.container}>
        <div className={styles.card}>
          <h1 className={styles.title}>Definir Nova Senha</h1>
          
          {error && <div className={styles.error}>{error}</div>}
          {message && (
            <div style={{ 
              backgroundColor: 'rgba(74, 222, 128, 0.1)', 
              color: '#4ade80', 
              padding: '12px', 
              borderRadius: '8px',
              marginBottom: '16px',
              textAlign: 'center',
              border: '1px solid #4ade80',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}>
              <FiCheckCircle /> {message}
            </div>
          )}

          {!message && (
            <form onSubmit={handleUpdate} className={styles.form}>
              <div className={styles.inputGroup}>
                <label htmlFor="password">Nova Senha</label>
                <div className={styles.inputWrapper}>
                  <FiLock className={styles.icon} />
                  <input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    required
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="confirmPassword">Confirmar Nova Senha</label>
                <div className={styles.inputWrapper}>
                  <FiLock className={styles.icon} />
                  <input
                    type="password"
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha"
                    required
                  />
                </div>
              </div>

              <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading ? 'Salvando...' : 'Salvar Nova Senha'}
              </button>
            </form>
          )}
        </div>
      </div>
    </Layout>
  );
}
