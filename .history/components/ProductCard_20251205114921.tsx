'use client';

import React, { useState } from 'react';
import { ref, update } from 'firebase/database';
import { database } from '../firebase/config';
import styles from '../styles/ProductCard.module.css';
import { useRouter } from 'next/router';

interface ProductCardProps {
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
  viewMode?: 'grid' | 'list';
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  id,
  title,
  price,
  image,
  status,
  date,
  clicks,
  description,
  onSale,
  previousPrice,
  discountPercent,
  viewMode = 'list',
  onEdit,
  onDelete,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const router = useRouter();

  const handleMarkUnavailable = async () => {
    try {
      const listingRef = ref(database, `listings/${id}`);
      await update(listingRef, { status: 'unavailable' });
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: title,
        text: description || title,
        url: `${window.location.origin}/clientes`,
      });
    } else {
      navigator.clipboard.writeText(`${window.location.origin}/clientes`);
      alert('Link copiado para a área de transferência!');
    }
  };

  return (
    <div className={`${styles.card} ${styles[viewMode]}`}>
      <div className={styles.cardContent}>
        <div className={styles.imageContainer}>
          <img src={image} alt={title} className={styles.image} />
        </div>
        
        <div className={styles.info}>
          <div className={styles.headerRow}>
            <h3 className={styles.title}>{title}</h3>
            <span className={`${styles.statusBadge} ${styles[status.toLowerCase()]}`}>
              {status}
            </span>
          </div>

          <div className={styles.priceRow}>
            <div className={styles.priceGroup}>
              {onSale && previousPrice ? (
                <>
                  <span className={styles.priceOld}>R${previousPrice}</span>
                  <span className={styles.price}>R${price}</span>
                  {typeof discountPercent === 'number' && (
                    <span className={styles.saleBadge}>-{discountPercent}%</span>
                  )}
                </>
              ) : (
                <span className={styles.price}>R${price}</span>
              )}
            </div>
            <span className={styles.date}>Anunciado em {date}</span>
          </div>
          
          {description && viewMode === 'list' && (
            <div className={styles.description}>{description}</div>
          )}
          
          <div className={styles.engagement}>
            <span className={styles.infoIcon}>ℹ️</span>
            Anunciado no Marketplace • {clicks} cliques no classificado
          </div>
        </div>
      </div>
      
      <div className={styles.actions}>
        <button className={styles.markUnavailableBtn} onClick={handleMarkUnavailable}>
          ✓ Marcar como indisponível
        </button>
        <button className={styles.shareBtn} onClick={handleShare}>
          Compartilhar
        </button>
        <button
          className={styles.chatBtn}
          onClick={() =>
            router.push(
              `/start-conversation?listingId=${encodeURIComponent(
                id
              )}&title=${encodeURIComponent(title)}`
            )
          }
        >
          💬 Conversar
        </button>
        <div className={styles.moreMenu}>
          <button 
            className={styles.moreBtn}
            onClick={() => setShowMenu(!showMenu)}
          >
            ⋯
          </button>
          {showMenu && (
            <div className={styles.menuDropdown}>
              {onEdit && (
                <button onClick={() => { onEdit(id); setShowMenu(false); }}>
                  ✏️ Editar
                </button>
              )}
              {onDelete && (
                <button onClick={() => { onDelete(id); setShowMenu(false); }}>
                  🗑️ Excluir
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
