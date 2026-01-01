'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { supabase } from '../../lib/supabaseClient';
import Layout from '../../components/Layout';
import ProductListings from '../../components/ProductListings';
import styles from '../../styles/ListingsPage.module.css';

interface Listing {
  id: string;
  title: string;
  price: string;
  image: string;
  status: string;
  date: string;
  clicks: number;
  description?: string;
  onSale?: boolean;
  previousPrice?: string;
  discountPercent?: number;
}

interface VendorProfile {
  storeName: string;
  username: string;
  description: string; // Used as Bio
  photoUrl: string;
  userId: string;
  whatsappUrl?: string;
  displayName?: string; // Fallback for storeName
}

const VendorCatalogPage: React.FC = () => {
  const router = useRouter();
  const { username } = router.query;
  
  const [vendor, setVendor] = useState<VendorProfile | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [filteredListings, setFilteredListings] = useState<Listing[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    if (username) {
      fetchVendorAndListings(username as string);
    }
  }, [username]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredListings(listings);
    } else {
      const lower = searchQuery.toLowerCase();
      setFilteredListings(
        listings.filter(l => l.title.toLowerCase().includes(lower))
      );
    }
  }, [searchQuery, listings]);

  const fetchVendorAndListings = async (usernameParam: string) => {
    setLoading(true);
    try {
      // 1. Buscar Perfil do Vendedor pelo Username
      const { data: profile, error: profileError } = await supabase
        .from('perfis')
        .select('*')
        .eq('username', usernameParam)
        .single();

      if (profileError || !profile) {
        console.error('Vendedor não encontrado');
        setLoading(false);
        return;
      }

      setVendor({
        storeName: profile.nome_loja,
        displayName: profile.display_name, // Fallback
        username: profile.username,
        description: profile.description,
        photoUrl: profile.photo_url,
        userId: profile.id,
        whatsappUrl: profile.whatsapp_url || profile.whatsapp, 
      });

      // 2. Buscar Anúncios deste Vendedor
      if (profile.id) {
        const { data: listingsData, error: listingsError } = await supabase
          .from('listings')
          .select('*')
          .eq('user_id', profile.id)
          .eq('status', 'active')
          .order('created_at', { ascending: false });

        if (listingsData) {
          const formatted = listingsData.map((item: any) => ({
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
          setListings(formatted);
          setFilteredListings(formatted);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar catálogo:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!username) return null;
  
  // Logic to determine display name
  const displayTitle = vendor?.storeName || vendor?.displayName || vendor?.username || 'Loja';

  return (
    <Layout>
      <Head>
        <title>{vendor ? `${displayTitle} - Catálogo` : 'Catálogo'}</title>
        <meta name="description" content={vendor?.description || 'Confira os produtos desta loja.'} />
      </Head>

      <div className={styles.container}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}>Carregando catálogo...</div>
        ) : !vendor ? (
          <div style={{ padding: 40, textAlign: 'center' }}>
            <h2>Loja não encontrada</h2>
            <p>O link pode estar incorreto ou a loja não existe mais.</p>
            <button 
              onClick={() => router.push('/explore')}
              style={{ marginTop: 16, padding: '10px 20px', background: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer' }}
            >
              Explorar Marketplace
            </button>
          </div>
        ) : (
          <>
            {/* Vendor Header */}
            <div style={{ 
              marginBottom: 32, 
              padding: 24, 
              background: 'white', 
              borderRadius: 12, 
              border: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              flexWrap: 'wrap'
            }}>
              {vendor.photoUrl ? (
                <img src={vendor.photoUrl} alt={displayTitle} style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-color)' }} />
              ) : (
                <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>🏪</div>
              )}
              
              <div style={{ flex: 1 }}>
                <h1 style={{ margin: 0, fontSize: 24, color: 'var(--text-primary)' }}>{displayTitle}</h1>
                {vendor.description && (
                  <p style={{ margin: '8px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>{vendor.description}</p>
                )}
              </div>

              {vendor.whatsappUrl && (
                <a 
                  href={`https://wa.me/${vendor.whatsappUrl.replace(/\D/g, '')}`} 
                  target="_blank" 
                  rel="noreferrer"
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 8, 
                    padding: '10px 20px', 
                    background: '#25D366', 
                    color: 'white', 
                    textDecoration: 'none', 
                    borderRadius: 20,
                    fontWeight: 600
                  }}
                >
                  <span>Falar no WhatsApp</span>
                </a>
              )}
            </div>

            {/* Search within Vendor */}
            <div className={styles.header}>
              <h2 className={styles.title} style={{ fontSize: 20 }}>Produtos</h2>
              <div className={styles.headerActions}>
                <div className={styles.searchContainer}>
                  <input
                    type="text"
                    placeholder={`Buscar na loja de ${displayTitle}...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={styles.searchInput}
                  />
                </div>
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

            <ProductListings
              listings={filteredListings}
              viewMode={viewMode}
              actionsVariant="share_chat_only" // Only allow sharing/chatting, not editing
            />
          </>
        )}
      </div>
    </Layout>
  );
};

export default VendorCatalogPage;
