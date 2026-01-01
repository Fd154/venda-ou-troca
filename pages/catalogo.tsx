'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Layout from '../components/Layout';
import ProductListings from '../components/ProductListings';
import styles from '../styles/ExplorePage.module.css';

const CatalogoPage: React.FC = () => {
  const [listings, setListings] = useState<any[]>([]);
  const [filteredListings, setFilteredListings] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [catalogMessage, setCatalogMessage] = useState('');
  const [exploreTitle, setExploreTitle] = useState('Explorar o Marketplace');

  const fetchListings = async () => {
    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .eq('status', 'active');
    
    if (data) {
      const formattedListings = data.map((item: any) => ({
        id: item.id,
        title: item.title,
        price: item.price,
        image: item.image,
        status: item.status,
        date: item.created_at,
        clicks: item.clicks,
        description: item.description,
        onSale: item.on_sale,
        previousPrice: item.previous_price,
        discountPercent: item.discount_percent
      }));
      setListings(formattedListings);
    }
  };

  const fetchProfile = async () => {
    const { data } = await supabase
      .from('perfis')
      .select('catalog_message, explore_title')
      .limit(1)
      .single();
      
    if (data) {
      setCatalogMessage(data.catalog_message || '');
      setExploreTitle(data.explore_title || 'Explorar o Marketplace');
    }
  };

  useEffect(() => {
    fetchListings();
    fetchProfile();

    const listingsChannel = supabase
      .channel('public:listings:active')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'listings', filter: 'status=eq.active' }, fetchListings)
      .subscribe();

    const profileChannel = supabase
      .channel('public:perfis')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'perfis' }, fetchProfile)
      .subscribe();

    return () => {
      supabase.removeChannel(listingsChannel);
      supabase.removeChannel(profileChannel);
    };
  }, []);

  useEffect(() => {
    let filtered = [...listings];
    if (searchQuery) {
      filtered = filtered.filter(listing =>
        listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        listing.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    const now = Date.now();
    const twoDays = 2 * 24 * 60 * 60 * 1000;
    filtered.sort((a, b) => {
      const ad = new Date(a.created_at || a.date || 0).getTime();
      const bd = new Date(b.created_at || b.date || 0).getTime();
      const aNew = isFinite(ad) && now - ad >= 0 && now - ad <= twoDays;
      const bNew = isFinite(bd) && now - bd >= 0 && now - bd <= twoDays;
      if (aNew && !bNew) return -1;
      if (!aNew && bNew) return 1;
      return (bd || 0) - (ad || 0);
    });
    setFilteredListings(filtered);
  }, [listings, searchQuery]);

  return (
    <Layout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>{exploreTitle}</h1>
          <div className={styles.searchContainer}>
            <input
              type="text"
              placeholder="Pesquisar produtos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
            <div className={styles.viewToggle}>
              <button
                className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.active : ''}`}
                onClick={() => setViewMode('grid')}
              >
                ⊞
              </button>
              <button
                className={`${styles.viewBtn} ${viewMode === 'list' ? styles.active : ''}`}
                onClick={() => setViewMode('list')}
              >
                ☰
              </button>
            </div>
          </div>
        </div>

        {catalogMessage && (
          <div style={{ 
            marginBottom: 20, 
            padding: 16, 
            backgroundColor: 'var(--bg-secondary)', 
            borderRadius: 8,
            border: '1px solid var(--border-color)',
            color: 'var(--text-primary)',
            fontSize: 14,
            lineHeight: 1.5
          }}>
            {catalogMessage}
          </div>
        )}

        <ProductListings
          listings={filteredListings}
          viewMode={viewMode}
          actionsVariant="share_chat_only"
        />
      </div>
    </Layout>
  );
};

export default CatalogoPage;
