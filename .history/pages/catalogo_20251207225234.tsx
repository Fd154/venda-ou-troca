'use client';

import React, { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { database } from '../firebase/config';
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

  useEffect(() => {
    const listingsRef = ref(database, 'listings');
    onValue(listingsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const listingsArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        const activeListings = listingsArray.filter(l => l.status === 'active');
        setListings(activeListings);
      } else {
        setListings([]);
      }
    });
  }, []);

  useEffect(() => {
    const profileMsgRef = ref(database, 'profile/catalogMessage');
    onValue(profileMsgRef, (snapshot) => {
      const msg = snapshot.val();
      setCatalogMessage(typeof msg === 'string' ? msg : '');
    });
  }, []);

  useEffect(() => {
    const titleRef = ref(database, 'profile/exploreTitle');
    onValue(titleRef, (snap) => {
      const t = snap.val();
      setExploreTitle(typeof t === 'string' && t.trim() ? t : 'Explorar o Marketplace');
    });
  }, []);

  useEffect(() => {
    let filtered = [...listings];
    if (searchQuery) {
      filtered = filtered.filter(listing =>
        listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        listing.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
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
          actionsVariant="share_only"
          messageOverlay={catalogMessage}
        />
      </div>
    </Layout>
  );
};

export default CatalogoPage;
