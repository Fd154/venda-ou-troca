'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Layout from '../components/Layout';
import ProtectedLayout from '../components/ProtectedLayout';
import { useAuth } from '../components/AuthProvider';
import styles from '../styles/InsightsPage.module.css';

const InsightsPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalListings: 0,
    totalViews: 0,
    totalClicks: 0,
    averagePrice: 0,
    activeListings: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;

      const { data } = await supabase
        .from('listings')
        .select('*')
        .eq('user_id', user.id);

      if (data) {
        const listings = data;
        const totalClicks = listings.reduce((sum, listing) => sum + (listing.clicks || 0), 0);
        const totalPrice = listings.reduce((sum, listing) => sum + parseFloat(listing.price || 0), 0);
        const activeListings = listings.filter((l: any) => l.status === 'active').length;

        setStats({
          totalListings: listings.length,
          totalViews: totalClicks * 3, // Estimativa
          totalClicks: totalClicks,
          averagePrice: listings.length > 0 ? totalPrice / listings.length : 0,
          activeListings: activeListings,
        });
      }
    };

    if (user) {
      fetchStats();
    }
    
    // Subscribe to changes (optional for insights, but good for consistency)
    const channel = supabase
      .channel('listings-insights')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'listings', filter: user ? `user_id=eq.${user.id}` : undefined }, fetchStats)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return (
    <ProtectedLayout>
      <Layout>
        <div className={styles.container}>
          <h1 className={styles.title}>Insights</h1>
          
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>📊</div>
              <div className={styles.statValue}>{stats.totalListings}</div>
              <div className={styles.statLabel}>Total de classificados</div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon}>👁️</div>
              <div className={styles.statValue}>{stats.totalViews}</div>
              <div className={styles.statLabel}>Visualizações totais</div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon}>🖱️</div>
              <div className={styles.statValue}>{stats.totalClicks}</div>
              <div className={styles.statLabel}>Cliques totais</div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon}>💰</div>
              <div className={styles.statValue}>R${stats.averagePrice.toFixed(2)}</div>
              <div className={styles.statLabel}>Preço médio</div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon}>✅</div>
              <div className={styles.statValue}>{stats.activeListings}</div>
              <div className={styles.statLabel}>Classificados ativos</div>
            </div>
          </div>

          <div className={styles.chartSection}>
            <h2 className={styles.sectionTitle}>Estatísticas de performance</h2>
            <div className={styles.chartPlaceholder}>
              <p>Gráficos de performance serão exibidos aqui</p>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedLayout>
  );
};

export default InsightsPage;
