'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ref, onValue, update, remove } from 'firebase/database';
import { database } from '../firebase/config';
import ProductListings from './ProductListings';
import styles from '../styles/Dashboard.module.css';
import { useRouter } from 'next/router';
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
}

const Dashboard: React.FC = () => {
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const pageSize = 30;
  const [page, setPage] = useState(1);
  const [discountPercent, setDiscountPercent] = useState<number>(10);
  const [updatingSale, setUpdatingSale] = useState<boolean>(false);

  useEffect(() => {
    const listingsRef = ref(database, 'listings');
    const unsubscribe = onValue(listingsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const listingsArray = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setListings(listingsArray);
      }
    });
    return () => {
      unsubscribe();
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
                        const listingRef = ref(database, `listings/${l.id}`);
                        await update(listingRef, { price: newPrice, previousPrice: prev, onSale: true, discountPercent });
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
                        const listingRef = ref(database, `listings/${l.id}`);
                        if (l.onSale && l.previousPrice) {
                          await update(listingRef, { price: l.previousPrice, previousPrice: null, onSale: false, discountPercent: null });
                        } else {
                          await update(listingRef, { onSale: false, discountPercent: null });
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
            await remove(ref(database, `listings/${id}`));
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
