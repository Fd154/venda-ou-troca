'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';
import Sidebar from './Sidebar';
import styles from '../styles/Layout.module.css';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthProvider';
import { FaSignOutAlt } from 'react-icons/fa';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const router = useRouter();
  const { user } = useAuth();
  const [userName, setUserName] = useState('');
  const [notifReady, setNotifReady] = useState(false);
  const lastAlertRef = useRef<Record<string, string>>({});
  const isClientMode = (() => {
    const p = typeof window !== 'undefined' ? window.location.pathname : (router.asPath || router.pathname || '');
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    const clientHost = (process.env.NEXT_PUBLIC_CLIENT_HOST || '').trim();
    const isClientDomain = clientHost ? (host === clientHost || host.endsWith(clientHost)) : /catalogo-canal-de-vendas/.test(host);
    return p.startsWith('/clientes') || (isClientDomain && (p === '/explore' || p === '/catalogo'));
  })();
  const isClientExploreOnly = (() => {
    const p = typeof window !== 'undefined' ? window.location.pathname : (router.asPath || router.pathname || '');
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    const clientHost = (process.env.NEXT_PUBLIC_CLIENT_HOST || '').trim();
    const isClientDomain = clientHost ? (host === clientHost || host.endsWith(clientHost)) : /catalogo-canal-de-vendas/.test(host);
    return p === '/clientes/explore' || (isClientDomain && (p === '/explore' || p === '/catalogo'));
  })();
  const isClientCatalogOnly = (() => {
    const p = typeof window !== 'undefined' ? window.location.pathname : (router.asPath || router.pathname || '');
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    const clientHost = (process.env.NEXT_PUBLIC_CLIENT_HOST || '').trim();
    const isClientDomain = clientHost ? (host === clientHost || host.endsWith(clientHost)) : /catalogo-canal-de-vendas/.test(host);
    return isClientDomain && p === '/catalogo';
  })();

  const isLoginPage = router.pathname === '/login' || router.pathname.startsWith('/login') || router.pathname === '/recuperar-senha' || router.pathname === '/atualizar-senha';

  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        const { data } = await supabase
          .from('perfis')
          .select('nome_loja, username, display_name')
          .eq('id', user.id)
          .single();
        
        if (data) {
          setUserName(data.nome_loja || data.display_name || data.username || 'Usuário');
        } else {
          setUserName(user.email?.split('@')[0] || 'Usuário');
        }
      } else {
        setUserName('');
      }
    };
    fetchProfile();
  }, [user]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  useEffect(() => {
    const update = () => {
      setSidebarOpen(window.innerWidth >= 769);
      setIsMobile(window.innerWidth < 769);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        setNotifReady(true);
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then((p) => {
          setNotifReady(p === 'granted');
        });
      }
    }
  }, []);

  useEffect(() => {
    const handleInsertsOrUpdates = (payload: any) => {
      const c = payload.new;
      if (!c) return;

      const ts = c.last_timestamp;
      const sender = c.last_sender;
      const id = c.id;

      const seenKey = `chat:lastSeen:${id}`;
      const seenTs = localStorage.getItem(seenKey) || '';

      if (sender === 'client' && ts && ts !== seenTs && lastAlertRef.current[id] !== ts) {
        lastAlertRef.current[id] = ts;
        try {
          const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = 880;
          gain.gain.value = 0.05;
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          setTimeout(() => {
            osc.stop();
            ctx.close();
          }, 200);
        } catch {}
        if (notifReady && 'Notification' in window) {
          const title = c.customer_name ? `Nova mensagem de ${c.customer_name}` : 'Nova mensagem';
          const body = c.last_message || c.listing_title || 'Mensagem recebida';
          try { new Notification(title, { body }); } catch {}
        }
      }
    };

    const channel = supabase
      .channel('conversations-layout')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'conversations' }, handleInsertsOrUpdates)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'conversations' }, handleInsertsOrUpdates)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [notifReady]);

  return (
    <div className={styles.container}>
      {isClientMode || isLoginPage ? null : <Sidebar isOpen={sidebarOpen} />}
      <main
        className={styles.mainContent}
        style={{
          marginLeft: (isClientMode || isLoginPage) ? 0 : undefined,
          padding: (isClientCatalogOnly || isLoginPage) ? 0 : undefined,
          display: isLoginPage ? 'flex' : undefined,
          flexDirection: isLoginPage ? 'column' : undefined,
          justifyContent: isLoginPage ? 'center' : undefined,
          alignItems: isLoginPage ? 'center' : undefined,
          minHeight: isLoginPage ? '100vh' : undefined,
        }}
      >
        {!isLoginPage && (isClientExploreOnly || !isClientMode) && !(isClientCatalogOnly && isMobile) && (
          <header className={styles.topbar}>
            <button className={styles.menuBtn} onClick={() => setSidebarOpen((v) => !v)} aria-label="Abrir menu">
              ☰
            </button>
            <div
              className={styles.brand}
              onClick={() => {
                const mainHost = (process.env.NEXT_PUBLIC_MAIN_HOST || 'canal-de-vendas-cb2a3.web.app').trim();
                const h = typeof window !== 'undefined' ? window.location.hostname : '';
                const ch = (process.env.NEXT_PUBLIC_CLIENT_HOST || '').trim();
                const onClient = ch ? (h === ch || h.endsWith(ch)) : /catalogo-canal-de-vendas/.test(h);
                if (onClient) {
                  window.location.href = `https://${mainHost}/`;
                }
              }}
            >
              🛍️ Marketplace
            </div>
            <div className={styles.topActions}>
              <button className={styles.topBtn}>Pesquisar</button>
              {user ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: '8px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>
                    Olá, {userName}
                  </span>
                  <button 
                    onClick={handleLogout}
                    style={{ 
                      background: 'none', 
                      border: 'none', 
                      cursor: 'pointer', 
                      color: 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '4px'
                    }}
                    title="Sair"
                    aria-label="Sair"
                  >
                    <FaSignOutAlt size={18} />
                  </button>
                </div>
              ) : (
                <button className={styles.topAvatar} onClick={() => router.push('/login')}>
                  Entrar
                </button>
              )}
            </div>
          </header>
        )}
        {children}
      </main>
      {!isClientMode && sidebarOpen && <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />}
      {!(isClientCatalogOnly && isMobile) && !isLoginPage && (
      <nav className={styles.mobileNav} aria-label="Menu móvel">
          {isClientMode ? (
            <>
              <button className={styles.mobileNavBtn} onClick={() => {
                const h = typeof window !== 'undefined' ? window.location.hostname : '';
                const ch = (process.env.NEXT_PUBLIC_CLIENT_HOST || '').trim();
                const onClient = ch ? (h === ch || h.endsWith(ch)) : /catalogo-canal-de-vendas/.test(h);
                router.push(onClient ? '/catalogo' : '/clientes/explore');
              }}>🏠 Catálogo</button>
              <button className={styles.mobileNavBtn} onClick={() => router.push('/chat')}>💬 Chat</button>
            </>
          ) : (
          <>
            <button className={styles.mobileNavBtn} onClick={() => router.push('/explore')}>🏠 Catálogo</button>
            <button className={styles.mobileNavBtn} onClick={() => router.push('/chat')}>💬 Chat</button>
            <button className={styles.mobileNavBtn} onClick={() => router.push('/listings')}>🏷️ Classificados</button>
            <button className={styles.mobileNavBtn} onClick={() => router.push('/')}>📊 Painel</button>
          </>
        )}
      </nav>
      )}
    </div>
  );
};

export default Layout;
