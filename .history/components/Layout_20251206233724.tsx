'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';
import Sidebar from './Sidebar';
import styles from '../styles/Layout.module.css';
import { ref, onValue } from 'firebase/database';
import { database } from '../firebase/config';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const router = useRouter();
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
    const convRef = ref(database, 'conversations');
    const unsub = onValue(convRef, (snap) => {
      const data = snap.val() || {};
      const keys = Object.keys(data);
      keys.forEach((id) => {
        const c = data[id] || {};
        const ts = String(c.lastTimestamp || '');
        const sender = String(c.lastSender || '');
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
            const title = c.customerName ? `Nova mensagem de ${c.customerName}` : 'Nova mensagem';
            const body = c.lastMessage || c.listingTitle || 'Mensagem recebida';
            try { new Notification(title, { body }); } catch {}
          }
        }
      });
    });
    return () => unsub();
  }, [notifReady]);

  return (
    <div className={styles.container}>
      {isClientMode ? null : <Sidebar isOpen={sidebarOpen} />}
      <main className={styles.mainContent}>
        {(isClientExploreOnly || !isClientMode) && !(isClientCatalogOnly && isMobile) && (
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
              <button className={styles.topAvatar}>👤</button>
            </div>
          </header>
        )}
        {children}
      </main>
      {!isClientMode && sidebarOpen && <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />}
      {!(isClientCatalogOnly && isMobile) && (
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
