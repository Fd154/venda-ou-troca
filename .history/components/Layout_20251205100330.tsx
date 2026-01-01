'use client';

import React from 'react';
import Sidebar from './Sidebar';
import styles from '../styles/Layout.module.css';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className={styles.container}>
      <Sidebar />
      <main className={styles.mainContent}>
        <header className={styles.topbar}>
          <div className={styles.brand}>🛍️ Marketplace</div>
          <div className={styles.topActions}>
            <button className={styles.topBtn}>Pesquisar</button>
            <button className={styles.topAvatar}>👤</button>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
};

export default Layout;
