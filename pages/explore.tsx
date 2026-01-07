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
    // 1. Fetch Listings from listings table with Vendor Info from perfis
    // Buscando nome_loja, display_name e username para exibir o nome correto
    const { data: listingsData, error } = await supabase
      .from('listings')
      .select('*, perfis(nome_loja, display_name, username, whatsapp)')
      .in('status', ['Novo', 'Usado'])
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar anúncios no Explore:', error);
    }
    
    if (listingsData) {
      const formattedListings = listingsData.map((item: any) => {
        // Acesso direto ao objeto join
        const vendor = item.perfis; 
        
        // Prioridade: nome_loja -> display_name -> username -> 'Vendedor Particular'
        const storeName = vendor?.nome_loja || vendor?.display_name || vendor?.username || 'Vendedor Particular';

        return {
          id: item.id,
          title: item.titulo || item.title,
          price: item.preco || item.price,
          image: item.imagem_url || item.image,
          status: item.status,
          date: item.created_at,
          clicks: 0,
          description: item.descricao || item.description,
          marca: item.marca,
          onSale: false,
          previousPrice: undefined,
          discountPercent: 0,
          vendorName: storeName,
          vendorUsername: vendor?.username,
          vendorWhatsapp: vendor?.whatsapp
        };
      });
      setListings(formattedListings);
    }
  };

  useEffect(() => {
    fetchListings();

    const listingsChannel = supabase
      .channel('public:listings:active')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'listings' }, fetchListings)
      .subscribe();
      
    return () => {
      supabase.removeChannel(listingsChannel);
    };
  }, []);

  useEffect(() => {
    let filtered = [...listings];

    if (searchQuery) {
      filtered = filtered.filter(listing =>
        listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        listing.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        listing.marca?.toLowerCase().includes(searchQuery.toLowerCase())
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
          </div>
          <div className={styles.viewToggle}>
            <button
              className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.active : ''}`}
              onClick={() => setViewMode('grid')}
              title="Visualização em grade"
            >
              ⊞
            </button>
            <button
              className={`${styles.viewBtn} ${viewMode === 'list' ? styles.active : ''}`}
              onClick={() => setViewMode('list')}
              title="Visualização em lista"
            >
              ☰
            </button>
          </div>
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
