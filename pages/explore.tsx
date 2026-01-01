'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Layout from '../components/Layout';
import ProductListings from '../components/ProductListings';
import styles from '../styles/ExplorePage.module.css';

const ExplorePage: React.FC = () => {
  const [listings, setListings] = useState<any[]>([]);
  const [filteredListings, setFilteredListings] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [exploreTitle, setExploreTitle] = useState('Explorar o Marketplace');

  const fetchListings = async () => {
    // 1. Fetch Listings
    const { data: listingsData, error } = await supabase
      .from('listings')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false });
    
    if (listingsData) {
      // 2. Fetch all profiles to map user_id to store info
      // Optimization: In a real app, we would join or fetch only needed profiles. 
      // Here we fetch all profiles for simplicity as volume is low.
      const { data: profiles } = await supabase
        .from('perfis')
        .select('id, nome_loja, username, display_name');
      
      const profileMap = new Map();
      if (profiles) {
        profiles.forEach(p => {
          if (p.id) profileMap.set(p.id, p);
        });
      }

      const formattedListings = listingsData.map((item: any) => {
        const vendor = profileMap.get(item.user_id);
        return {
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
          discountPercent: item.discount_percent,
          vendorName: vendor?.nome_loja || vendor?.display_name || vendor?.username || 'Loja',
          vendorUsername: vendor?.username
        };
      });
      setListings(formattedListings);
    }
  };

  const fetchProfileTitle = async () => {
    const { data } = await supabase
      .from('perfis')
      .select('explore_title')
      .limit(1)
      .single();
    
    if (data && data.explore_title) {
      setExploreTitle(data.explore_title);
    }
  };

  useEffect(() => {
    fetchListings();
    fetchProfileTitle();

    const listingsChannel = supabase
      .channel('public:listings:active')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'listings', filter: 'status=eq.active' }, fetchListings)
      .subscribe();
      
    const profileChannel = supabase
      .channel('public:perfis')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'perfis' }, fetchProfileTitle)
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
      const ad = new Date(a.date || 0).getTime();
      const bd = new Date(b.date || 0).getTime();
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

        <div className={styles.results}>
          <p className={styles.resultsText}>
            {filteredListings.length} resultado(s) encontrado(s)
          </p>
        </div>

        <ProductListings
          listings={filteredListings}
          viewMode={viewMode}
          actionsVariant="share_chat_only"
        />
      </div>
    </Layout>
  );
};

export default ExplorePage;
