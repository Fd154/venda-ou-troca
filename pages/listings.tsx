'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';
import Layout from '../components/Layout';
import ProtectedLayout from '../components/ProtectedLayout';
import ProductListings from '../components/ProductListings';
import styles from '../styles/ListingsPage.module.css';
import { useAuth } from '../components/AuthProvider';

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

const ListingsPage: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [filteredListings, setFilteredListings] = useState<Listing[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('date');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const pageSize = 30;
  const [page, setPage] = useState(1);
  const [exploreTitle, setExploreTitle] = useState('Explorar o Marketplace');
  const [savingTitle, setSavingTitle] = useState(false);

  const fetchListings = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .eq('user_id', user.id);
    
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

  const fetchProfileTitle = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('perfis')
      .select('explore_title')
      .eq('id', user.id)
      .limit(1)
      .single();
    
    if (data && data.explore_title) {
      setExploreTitle(data.explore_title);
    }
  };

  useEffect(() => {
    if (user) {
      fetchListings();
      fetchProfileTitle();
    }

    const listingsChannel = supabase
      .channel('public:listings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'listings' }, (payload) => {
        if (user) fetchListings();
      })
      .subscribe();
      
    const profileChannel = supabase
      .channel('public:perfis')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'perfis' }, (payload) => {
         if (user) fetchProfileTitle();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(listingsChannel);
      supabase.removeChannel(profileChannel);
    };
  }, [user]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchQuery), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    let filtered = [...listings];

    // Search filter
    if (debouncedQuery) {
      filtered = filtered.filter(listing =>
        listing.title.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
        listing.description?.toLowerCase().includes(debouncedQuery.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(listing => listing.status === statusFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'price_asc':
          return parseFloat(a.price) - parseFloat(b.price);
        case 'price_desc':
          return parseFloat(b.price) - parseFloat(a.price);
        case 'clicks':
          return (b.clicks || 0) - (a.clicks || 0);
        default:
          return 0;
      }
    });

    setFilteredListings(filtered);
  }, [listings, debouncedQuery, statusFilter, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, sortBy]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(filteredListings.length / pageSize)), [filteredListings.length]);
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * pageSize;
  const pageEnd = pageStart + pageSize;
  const pageItems = filteredListings.slice(pageStart, pageEnd);

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este classificado?')) {
      try {
        await supabase
          .from('listings')
          .delete()
          .eq('id', id);
      } catch (error) {
        console.error('Erro ao excluir:', error);
        alert('Erro ao excluir classificado.');
      }
    }
  };

  const handleEdit = (id: string) => {
    router.push(`/edit?id=${id}`);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setSortBy('date');
  };

  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  const clientHost = (process.env.NEXT_PUBLIC_CLIENT_HOST || 'catalogo-canal-de-vendas.web.app').trim();
  const isClientDomain = clientHost ? (host === clientHost || host.endsWith(clientHost)) : false;
  const isClientPath = typeof window !== 'undefined' ? window.location.pathname.startsWith('/clientes') : false;

  return (
    <ProtectedLayout>
      <Layout>
        <div className={styles.container}>
          <div className={styles.header}>
            <h1 className={styles.title}>{(isClientDomain || isClientPath) ? 'Explorar o Marketplace' : 'Seus classificados'}</h1>
            <div className={styles.headerActions}>
              <div className={styles.searchContainer}>
                <input
                  type="text"
                  placeholder={(isClientDomain || isClientPath) ? 'Pesquisar produtos...' : 'Pesquisar seus classificados'}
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="text"
                  value={exploreTitle}
                  onChange={(e) => setExploreTitle(e.target.value)}
                  placeholder="Título da página Explorar"
                  className={styles.searchInput}
                  style={{ width: 260 }}
                />
                <button
                  className={styles.viewBtn}
                  onClick={async () => {
                    if (savingTitle) return;
                    if (!user) return;
                    setSavingTitle(true);
                    try {
                      const { error } = await supabase
                        .from('perfis')
                        .update({ explore_title: exploreTitle })
                        .eq('id', user.id);
                      
                      if (error) throw error;
                    } catch (err) {
                      console.error('Erro ao salvar título:', err);
                    } finally {
                      setSavingTitle(false);
                    }
                  }}
                  title="Salvar título"
                >
                  {savingTitle ? 'Salvando...' : 'Salvar título'}
                </button>
              </div>
            </div>
          </div>

          <div className={styles.filtersSection}>
            <button
              className={styles.filterToggle}
              onClick={() => setShowFilters(!showFilters)}
            >
              Filtros {showFilters ? '▲' : '▼'}
            </button>
            {showFilters && (
              <div className={styles.filters}>
                <div className={styles.filterGroup}>
                  <label className={styles.filterLabel}>Classificar por:</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className={styles.filterSelect}
                  >
                    <option value="date">Data (mais recente)</option>
                    <option value="price_asc">Preço (menor para maior)</option>
                    <option value="price_desc">Preço (maior para menor)</option>
                    <option value="clicks">Mais cliques</option>
                  </select>
                </div>
                <div className={styles.filterGroup}>
                  <label className={styles.filterLabel}>Status:</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className={styles.filterSelect}
                  >
                    <option value="all">Todos</option>
                    <option value="active">Em estoque</option>
                    <option value="pending">Pendente</option>
                    <option value="unavailable">Indisponível</option>
                    <option value="sold">Vendido</option>
                    <option value="draft">Rascunho</option>
                  </select>
                </div>
                <button className={styles.clearBtn} onClick={clearFilters}>
                  Limpar
                </button>
              </div>
            )}
          </div>

          <div className={styles.stats}>
          <span className={styles.statText}>
            {filteredListings.length} classificado(s) encontrado(s)
          </span>
          <div className={styles.statusChips}>
            {['all', 'active', 'pending', 'sold', 'unavailable', 'draft'].map((status) => (
              <button
                key={status}
                type="button"
                className={`${styles.statusChip} ${
                  statusFilter === status ? styles.statusChipActive : ''
                }`}
                onClick={() => setStatusFilter(status)}
              >
                {status === 'all'
                  ? 'Todos'
                  : status === 'active'
                  ? 'Em estoque'
                  : status === 'pending'
                  ? 'Pendente'
                  : status === 'sold'
                  ? 'Vendido'
                  : status === 'unavailable'
                  ? 'Indisponível'
                  : 'Rascunho'}
              </button>
            ))}
          </div>
          </div>

          <ProductListings
            listings={pageItems}
            viewMode={viewMode}
            actionsVariant={(isClientDomain || isClientPath) ? 'share_chat_only' : 'manage_only'}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
              Página {currentPage} de {totalPages} • {filteredListings.length} classificado(s)
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className={styles.viewBtn}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                title="Página anterior"
              >
                ←
              </button>
              <button
                className={styles.viewBtn}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                title="Próxima página"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedLayout>
  );
};

export default ListingsPage;
