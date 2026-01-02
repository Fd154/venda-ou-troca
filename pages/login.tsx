import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';
import Layout from '../components/Layout';
import Head from 'next/head';
import styles from '../styles/LoginPage.module.css';
import { useAuth } from '../components/AuthProvider';
import { FiMail, FiCheckCircle } from 'react-icons/fi';

export default function LoginPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  // Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [storeName, setStoreName] = useState('');

  // Auto-redirect if user becomes authenticated
  useEffect(() => {
    if (user) {
      router.push('/profile');
    }
  }, [user, router]);

  const [host, setHost] = useState('vendaoutroca.com');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setHost(window.location.host);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      
      // Redirect handled by useEffect
    } catch (err: any) {
      console.error('Erro no login:', err);
      if (err.message === 'Invalid login credentials' || err.status === 400) {
        setError('E-mail ou senha incorretos.');
      } else if (err.message.includes('Email not confirmed')) {
        setError('Por favor, confirme seu e-mail antes de entrar.');
      } else {
        setError('E-mail ou senha incorretos.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);

    // Basic validation
    if (!username || !storeName) {
      setError('Preencha todos os campos obrigatórios.');
      setLoading(false);
      return;
    }

    try {
      // 1. Check if username exists BEFORE creating auth user
      const { data: existingUser } = await supabase
        .from('perfis')
        .select('id')
        .eq('username', username)
        .maybeSingle();

      if (existingUser) {
        setError('Este username já está em uso. Por favor, escolha outro.');
        setLoading(false);
        return;
      }

      // 2. Create Auth User with Metadata
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username.toLowerCase().replace(/\s+/g, ''),
            nome_loja: storeName,
          }
        }
      });

      if (authError) throw authError;

      if (authData.user && !authData.session) {
        // Email confirmation required
        setVerificationSent(true);
        return;
      }

      if (authData.user && authData.session) {
        // 3. Create Profile Record (only if session exists)
        console.log('User created, creating profile for:', authData.user.id);
        
        const { error: profileError } = await supabase
          .from('perfis')
          .insert([
            {
              id: authData.user.id,
              username: username.toLowerCase().replace(/\s+/g, ''),
              nome_loja: storeName,
              whatsapp: '', 
              email: email,
            }
          ]);

        if (profileError) {
          console.error('Error creating profile (technical):', profileError);
          if (profileError.code === '23505') { // Unique violation
             setError('Este username já está em uso (conflito detectado).');
          } else {
             setError(`Erro técnico ao criar perfil: ${profileError.message}.`);
          }
        } else {
          console.log('Profile created successfully');
          setError(null);
          router.push('/profile');
        }
      }

    } catch (err: any) {
      console.error('Erro no cadastro:', err);
      setError(err.message || 'Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  if (verificationSent) {
    return (
      <Layout>
        <Head>
          <title>Verifique seu E-mail - Venda ou Troca</title>
        </Head>
        <div className={styles.container}>
          <div className={styles.card} style={{ textAlign: 'center', padding: '40px 20px' }}>
            <h1 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: '#fff' }}>Venda ou Troca</h1>
            
            <div style={{ margin: '30px 0', color: '#4ade80' }}>
              <FiMail size={64} />
            </div>

            <h2 style={{ fontSize: '1.4rem', marginBottom: '16px', color: '#eee' }}>Quase pronto!</h2>
            
            <p style={{ color: '#ccc', lineHeight: '1.6', marginBottom: '30px', fontSize: '1.1rem' }}>
              📧 Enviamos um link de confirmação para o seu e-mail.<br />
              Por favor, verifique sua caixa de entrada (e o lixo eletrônico) para ativar sua loja.
            </p>

            <button 
              onClick={() => {
                setVerificationSent(false);
                setIsSignUp(false);
              }}
              className={styles.submitBtn}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <FiCheckCircle size={20} />
              Já confirmei meu e-mail
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Head>
        <title>{isSignUp ? 'Criar Conta' : 'Login'} - Venda ou Troca</title>
      </Head>
      <div className={styles.container}>
        <div className={styles.card}>
          <h1 className={styles.title}>{isSignUp ? 'Criar sua Loja' : 'Acessar Painel'}</h1>
          
          {error && <div className={styles.error}>{error}</div>}

          <form onSubmit={isSignUp ? handleSignUp : handleLogin} className={styles.form}>
            
            {isSignUp && (
              <>
                <div className={styles.inputGroup}>
                  <label htmlFor="storeName">Nome da Loja</label>
                  <input
                    type="text"
                    id="storeName"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="Ex: Bazar do João"
                    required
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label htmlFor="username">Username (Link do Catálogo)</label>
                  <div className={styles.usernameWrapper}>
                    <span className={styles.prefix}>/</span>
                    <input
                      type="text"
                      id="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ''))}
                      placeholder="bazardojoao"
                      required
                    />
                  </div>
                  <small className={styles.hint}>Seu link será: {host}/{username || 'sua-loja'}</small>
                </div>
              </>
            )}

            <div className={styles.inputGroup}>
              <label htmlFor="email">E-mail</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="password">Senha</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                required
              />
            </div>

            <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading ? 'Carregando...' : (isSignUp ? 'Criar Conta' : 'Entrar')}
              </button>

              {!isSignUp && (
                <div style={{ textAlign: 'center', marginTop: '12px' }}>
                  <a 
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      router.push('/recuperar-senha');
                    }}
                    style={{ color: '#aaa', fontSize: '0.9rem', textDecoration: 'none' }}
                  >
                    Esqueci minha senha
                  </a>
                </div>
              )}
            </form>
          <div className={styles.footer}>
            <p>
              {isSignUp ? 'Já tem uma conta?' : 'Ainda não tem uma loja?'}
              <button 
                type="button" 
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError(null);
                }}
                className={styles.toggleBtn}
              >
                {isSignUp ? 'Fazer Login' : 'Criar Conta'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
