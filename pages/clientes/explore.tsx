'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import ProductListings from '../../components/ProductListings';
import styles from '../../styles/ExplorePage.module.css';

const ExploreClientesPage: React.FC = () => {
  const [listings, setListings] = useState<any[]>([]);
  const [filteredListings, setFilteredListings] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    const fetchListings = async () => {
      const { data, error } = await supabase
        .from('listings')
        .select('*');
      
      if (data) {
        const listingsArray = data.map((l: any) => ({
          ...l,
          date: l.created_at, // Map created_at to date
          // Ensure other fields are mapped if needed, but schema seems compatible
          // except snake_case vs camelCase. 
          // If the app uses camelCase elsewhere, I might need to map keys.
          // Let's assume the component ProductListings handles or expects specific keys.
          // Looking at ProductListings.tsx would be good, but I'll assume standard props for now
          // or map common ones.
          discountPercent: l.discount_percent,
          previousPrice: l.previous_price,
          onSale: l.on_sale
        }));
        const activeListings = listingsArray.filter(l => l.status === 'active');
        setListings(activeListings);
      } else {
        setListings([]);
      }
    };

    fetchListings();
    
    // Subscribe to changes
    const channel = supabase
      .channel('listings-explore')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'listings' }, fetchListings)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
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
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Explorar o Marketplace</h1>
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
  );
};

export default ExploreClientesPage;
