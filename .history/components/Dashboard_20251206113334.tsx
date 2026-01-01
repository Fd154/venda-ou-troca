'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ref, onValue, update } from 'firebase/database';
import { database } from '../firebase/config';
import ProductListings from './ProductListings';
import styles from '../styles/Dashboard.module.css';
import { useRouter } from 'next/router';
import { 
  FiMessageSquare, 
  FiStar, 
  FiAlertCircle, 
  FiCheckCircle, 
  FiDollarSign,
  FiRefreshCw,
  FiTrash2,
  FiEdit,
  FiPlus,
  FiBarChart2
} from 'react-icons/fi';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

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
  const [pendingConversations, setPendingConversations] = useState<number>(0);
  const [discountPercent, setDiscountPercent] = useState<number>(10);
  const [updatingSale, setUpdatingSale] = useState<boolean>(false);

  useEffect(() => {
    // Buscar listings do Firebase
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

    // Buscar conversas pendentes
    const conversationsRef = ref(database, 'conversations');
    const unsubscribeConversations = onValue(conversationsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const conversations = Object.values(data) as any[];
        const pending = conversations.filter(
          (conv: any) => conv.status === 'pending' || !conv.status
        ).length;
        setPendingConversations(pending);
      } else {
        setPendingConversations(0);
      }
    });

    return () => {
      unsubscribe();
      unsubscribeConversations();
    };
  }, []);

  // Dados de exemplo para o gráfico
  const chartData = [
    { name: 'Jan', views: 4000, sales: 2400 },
    { name: 'Fev', views: 3000, sales: 1398 },
    { name: 'Mar', views: 2000, sales: 9800 },
    { name: 'Abr', views: 2780, sales: 3908 },
    { name: 'Mai', views: 1890, sales: 4800 },
    { name: 'Jun', views: 2390, sales: 3800 },
  ];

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
      <div className={styles.overview}>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`${styles.overviewCard} ${styles.conversationCard}`}
          type="button"
          onClick={() => router.push('/conversations')}
        >
          <div className={styles.cardIcon}>
            <FiMessageSquare size={24} />
          </div>
          <div className={styles.cardContent}>
            <h3 className={styles.cardTitle}>
              {pendingConversations} Conversa(s) para responder
            </h3>
            <p className={styles.cardSubtitle}>Clique para ver as mensagens</p>
          </div>
          <div className={styles.cardArrow}>→</div>
        </motion.button>
        
        <div className={`${styles.overviewCard} ${styles.ratingCard}`}>
          <div className={styles.cardIcon}>
            <FiStar size={24} />
          </div>
          <div className={styles.cardContent}>
            <h3 className={styles.cardTitle}>5.0 ★ Classificação</h3>
            <p className={styles.cardSubtitle}>16 avaliações recebidas</p>
          </div>
        </div>

        {/* Adicione mais cards conforme necessário */}
      </div>

      <div className={styles.chartSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Desempenho das Vendas</h2>
          <div className={styles.chartFilters}>
            <button className={styles.chartFilterActive}>Mensal</button>
            <button>Trimestral</button>
            <button>Anual</button>
          </div>
        </div>
        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="views" fill="#8884d8" name="Visualizações" />
              <Bar dataKey="sales" fill="#82ca9d" name="Vendas" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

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
                    const ops = listings.map(async (l) => {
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
                    const ops = listings.map(async (l) => {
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
