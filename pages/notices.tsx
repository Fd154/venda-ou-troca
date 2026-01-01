'use client';

import React from 'react';
import Layout from '../components/Layout';
import styles from '../styles/NoticesPage.module.css';

const NoticesPage: React.FC = () => {
  const notices = [
    {
      id: 1,
      title: 'Novo recurso: Turbinar classificados',
      message: 'Agora você pode turbinar seus classificados para alcançar mais pessoas!',
      date: '01/12/2024',
      read: false,
    },
    {
      id: 2,
      title: 'Lembrete: Renovar seus classificados',
      message: 'Alguns de seus classificados estão próximos da data de expiração. Considere renová-los.',
      date: '30/11/2024',
      read: false,
    },
    {
      id: 3,
      title: 'Bem-vindo ao Marketplace!',
      message: 'Obrigado por usar nossa plataforma. Comece criando seu primeiro classificado.',
      date: '25/11/2024',
      read: true,
    },
  ];

  return (
    <Layout>
      <div className={styles.container}>
        <h1 className={styles.title}>Avisos</h1>
        
        <div className={styles.noticesList}>
          {notices.map((notice) => (
            <div
              key={notice.id}
              className={`${styles.noticeCard} ${!notice.read ? styles.unread : ''}`}
            >
              <div className={styles.noticeHeader}>
                <h3 className={styles.noticeTitle}>{notice.title}</h3>
                <span className={styles.noticeDate}>{notice.date}</span>
              </div>
              <p className={styles.noticeMessage}>{notice.message}</p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default NoticesPage;
