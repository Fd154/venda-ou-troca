'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Sidebar from './Sidebar';
import styles from '../styles/Layout.module.css';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const update = () => {
      setSidebarOpen(window.innerWidth >= 769);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return (
    <div className={styles.container}>
      <Sidebar isOpen={sidebarOpen} />
      <main className={styles.mainContent}>
        <header className={styles.topbar}>
          <button className={styles.menuBtn} onClick={() => setSidebarOpen((v) => !v)} aria-label="Abrir menu">
            ☰
          </button>
          <div className={styles.brand}>🛍️ Marketplace</div>
          <div className={styles.topActions}>
            <button className={styles.topBtn}>Pesquisar</button>
            <button className={styles.topAvatar}>👤</button>
          </div>
        </header>
        {children}
      </main>
      {sidebarOpen && <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />}
      <nav className={styles.mobileNav} aria-label="Menu móvel">
        <button className={styles.mobileNavBtn} onClick={() => router.push('/explore')}>🏠 Catálogo</button>
        <button className={styles.mobileNavBtn} onClick={() => router.push('/chat')}>💬 Chat</button>
        <button className={styles.mobileNavBtn} onClick={() => router.push('/listings')}>🏷️ Classificados</button>
        <button className={styles.mobileNavBtn} onClick={() => router.push('/')}>📊 Painel</button>
      </nav>
    </div>
  );
};

export default Layout;
