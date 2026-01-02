import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';
import Layout from '../components/Layout';
import Head from 'next/head';
import styles from '../styles/LoginPage.module.css';
import { FiMail, FiArrowLeft } from 'react-icons/fi';

export default function RecuperarSenhaPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/atualizar-senha`,
      });

      if (error) throw error;

      setMessage('Se este e-mail estiver cadastrado, você receberá um link em instantes. Verifique sua caixa de entrada.');
    } catch (err: any) {
      console.error('Erro na recuperação:', err);
      // Mensagem genérica para segurança ou específica se preferir
      setError('Ocorreu um erro ao tentar enviar o e-mail. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Head>
        <title>Recuperar Senha - Venda ou Troca</title>
      </Head>
      <div className={styles.container}>
        <div className={styles.card}>
          <h1 className={styles.title}>Recuperar Senha</h1>
          
          {error && <div className={styles.error}>{error}</div>}
          {message && (
            <div style={{ 
              backgroundColor: 'rgba(74, 222, 128, 0.1)', 
              color: '#4ade80', 
              padding: '12px', 
              borderRadius: '8px',
              marginBottom: '16px',
              textAlign: 'center',
              border: '1px solid #4ade80'
            }}>
              {message}
            </div>
          )}

          {!message && (
            <form onSubmit={handleRecover} className={styles.form}>
              <div className={styles.inputGroup}>
                <label htmlFor="email">E-mail</label>
                <div className={styles.inputWrapper}>
                  <FiMail className={styles.icon} />
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Seu e-mail cadastrado"
                    required
                  />
                </div>
              </div>

              <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading ? 'Enviando...' : 'Enviar Link de Recuperação'}
              </button>
            </form>
          )}

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <button 
              onClick={() => router.push('/login')}
              style={{
                background: 'none',
                border: 'none',
                color: '#aaa',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                margin: '0 auto',
                fontSize: '0.9rem'
              }}
            >
              <FiArrowLeft /> Voltar para o Login
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
