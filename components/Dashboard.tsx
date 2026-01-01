'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import ProductListings from './ProductListings';
import styles from '../styles/Dashboard.module.css';
import { useRouter } from 'next/router';
import { useAuth } from './AuthProvider';
import CatalogCard from './CatalogCard';
import { 
  FiAlertCircle, 
  FiCheckCircle, 
  FiDollarSign,
  FiRefreshCw,
  FiPlus
} from 'react-icons/fi';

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
  vendorName?: string;
  vendorUsername?: string;
}

const Dashboard: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [username, setUsername] = useState<string | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const pageSize = 30;
  const [page, setPage] = useState(1);
  const [discountPercent, setDiscountPercent] = useState<number>(10);
  const [updatingSale, setUpdatingSale] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      supabase
        .from('perfis')
        .select('username')
        .eq('id', user.id)
        .single()
        .then(({ data }) => {
          if (data && data.username) {
            setUsername(data.username);
          }
        });
    }
  }, [user]);

  const fetchListings = async () => {
    const { data, error } = await supabase
      .from('listings')
      .select('*');
    
    if (data) {
      // Fetch all profiles to map user_id to store info
      const { data: profiles } = await supabase
        .from('perfis')
        .select('id, nome_loja, username, display_name');
      
      const profileMap = new Map();
      if (profiles) {
        profiles.forEach(p => {
          if (p.id) profileMap.set(p.id, p);
        });
      }

      const formattedListings = data.map((item: any) => {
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

  useEffect(() => {
    fetchListings();
    
    const channel = supabase
      .channel('dashboard_listings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'listings' }, fetchListings)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);


  const filteredListings = useMemo(() => {
    let arr = [...listings];
    if (inStockOnly) {
      arr = arr.filter((l) => l.status === 'active');
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      arr = arr.filter(
        (l) =>
          (l.title || '').toLowerCase().includes(q) ||
          (l.description || '').toLowerCase().includes(q)
      );
    }
    return arr;
  }, [listings, inStockOnly, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredListings.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * pageSize;
  const pageEnd = pageStart + pageSize;
  const pageItems = filteredListings.slice(pageStart, pageEnd);

  useEffect(() => {
    setPage(1);
  }, [inStockOnly, searchQuery]);

  return (
    <div className={styles.dashboard}>
      
      {username && <CatalogCard username={username} />}

      {/* Seção de Anúncios */}
      <div className={styles.listingsSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Meus Anúncios</h2>
          <div className={styles.actionButtons}>
            <button
              className={styles.primaryBtn}
              type="button"
              onClick={() => router.push('/create')}
              title="Incluir anúncio"
            >
              <FiPlus size={16} /> Incluir anúncio
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="text"
                placeholder="Pesquisar anúncios"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
              />
              <button
                className={styles.secondaryBtn}
                onClick={() => setInStockOnly((v) => !v)}
                title="Mostrar somente em estoque"
              >
                {inStockOnly ? <><FiCheckCircle size={16} /> Somente em estoque</> : <><FiAlertCircle size={16} /> Todos os status</>}
              </button>
              <input
                type="number"
                min={0}
                max={90}
                step={1}
                value={discountPercent}
                onChange={(e) => setDiscountPercent(parseInt(e.target.value || '0', 10))}
                style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)', width: 90 }}
              />
              <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>% desconto</span>
              <button 
                className={styles.primaryBtn}
                onClick={async () => {
                  if (updatingSale) return;
                  setUpdatingSale(true);
                  try {
                    const ops = listings
                      .filter((l) => l.status === 'active')
                      .map(async (l) => {
                        const orig = parseFloat(l.price || '0');
                        if (!orig || isNaN(orig)) return;
                        const prev = l.previousPrice || l.price;
                        const newPrice = Math.max(0, parseFloat((orig * (1 - discountPercent / 100)).toFixed(2))).toString();
                        
                        await supabase
                          .from('listings')
                          .update({ 
                            price: newPrice, 
                            previous_price: prev, 
                            on_sale: true, 
                            discount_percent: discountPercent 
                          })
                          .eq('id', l.id);
                      });
                    await Promise.all(ops);
                  } finally {
                    setUpdatingSale(false);
                  }
                }}
              >
                <FiDollarSign size={16} /> Aplicar promoção
              </button>
              <button 
                className={styles.secondaryBtn}
                onClick={async () => {
                  if (updatingSale) return;
                  setUpdatingSale(true);
                  try {
                    const ops = listings
                      .filter((l) => l.status === 'active')
                      .map(async (l) => {
                        if (l.onSale && l.previousPrice) {
                          await supabase
                            .from('listings')
                            .update({ 
                              price: l.previousPrice, 
                              previous_price: null, 
                              on_sale: false, 
                              discount_percent: null 
                            })
                            .eq('id', l.id);
                        } else {
                          await supabase
                            .from('listings')
                            .update({ 
                              on_sale: false, 
                              discount_percent: null 
                            })
                            .eq('id', l.id);
                        }
                      });
                    await Promise.all(ops);
                  } finally {
                    setUpdatingSale(false);
                  }
                }}
              >
                <FiRefreshCw size={16} /> Remover promoção
              </button>
            </div>
            
          </div>
        </div>
        
        {/* Lista de anúncios será renderizada aqui */}
        <ProductListings 
          listings={pageItems}
          onEdit={(id) => router.push(`/edit?id=${id}`)}
          onDelete={async (id) => {
            const ok = typeof window !== 'undefined' ? window.confirm('Tem certeza que deseja excluir este anúncio?') : true;
            if (!ok) return;
            await supabase
              .from('listings')
              .delete()
              .eq('id', id);
          }}
          actionsVariant="manage_only"
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
            Página {currentPage} de {totalPages} • {filteredListings.length} anúncio(s)
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className={styles.secondaryBtn}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
            >
              ← Anterior
            </button>
            <button
              className={styles.secondaryBtn}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
            >
              Próxima →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
