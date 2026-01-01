'use client';

import React, { useState } from 'react';
import { ref, update } from 'firebase/database';
import { database } from '../firebase/config';
import styles from '../styles/ProductCard.module.css';
import { useRouter } from 'next/router';
import { openExternalLink } from '../utils/windowManager';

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
  showActions?: boolean;
  actionsVariant?: 'all' | 'share_chat_only' | 'none' | 'manage_only';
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
  showActions = true,
  actionsVariant = 'all',
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [discountValue, setDiscountValue] = useState<number>(typeof discountPercent === 'number' ? discountPercent : 10);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const router = useRouter();
  const fallbackImg = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'><rect width='100%' height='100%' fill='%231f2937'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-family='sans-serif' font-size='24'>Sem imagem</text></svg>";
  const normalizeImageUrl = (raw: string) => {
    let input = (raw || '').trim();
    // Remove aspas acidentais
    input = input.replace(/^['"]|['"]$/g, '');
    if (!input) return '';
    try {
      // data URL (base64)
      if (input.startsWith('data:image/')) {
        return input;
      }
      // Prefixo para domínios sem protocolo
      const domainLike = /^[a-z0-9.-]+\.[a-z]{2,}([/:].*)?$/i;
      if (input.startsWith('www.') || domainLike.test(input)) {
        input = `https://${input}`;
      }
      // Google Drive
      if (input.includes('drive.google.com')) {
        const fileIdMatch = input.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || input.match(/id=([a-zA-Z0-9_-]+)/);
        const id = fileIdMatch && fileIdMatch[1] ? fileIdMatch[1] : undefined;
        if (id) return `https://drive.google.com/uc?export=view&id=${id}`;
      }
      // Somente ID do Drive (20+ caracteres)
      if (/^[a-zA-Z0-9_-]{20,}$/.test(input)) {
        return `https://drive.google.com/uc?export=view&id=${input}`;
      }
      // Dropbox
      if (input.includes('dropbox.com')) {
        return input.replace('?dl=0', '?raw=1');
      }
      // OneDrive short links
      if (input.includes('1drv.ms') || input.includes('onedrive.live.com')) {
        return input.includes('?') ? `${input}&download=1` : `${input}?download=1`;
      }
      // Encode spaces and non-ASCII safely
      const u = new URL(input);
      if (u.protocol === 'http:') {
        const proxied = `https://images.weserv.nl/?url=${encodeURIComponent(u.host + u.pathname + u.search)}`;
        return proxied;
      }
      return u.toString();
    } catch {
      // Fallback to encodeURI to salvage minor formatting issues
      return encodeURI(input);
    }
  };
  const normalized = normalizeImageUrl(image);
  const initialImg = normalized && (normalized.startsWith('http://') || normalized.startsWith('https://') || normalized.startsWith('/')) ? normalized : fallbackImg;
  const [imgSrc, setImgSrc] = useState<string>(initialImg);

  const getStatusKey = (text: string) => {
    const t = (text || '').toLowerCase();
    if (t.includes('estoque') || t === 'active') return 'active';
    if (t.includes('indispon') || t === 'unavailable') return 'unavailable';
    if (t.includes('penden') || t === 'pending') return 'pending';
    if (t.includes('vendido') || t === 'sold') return 'sold';
    if (t.includes('rascunho') || t === 'draft') return 'draft';
    return 'active';
  };

  const statusKey = getStatusKey(status);
  const isUnavailable = statusKey === 'unavailable';

  const handleToggleAvailability = async () => {
    try {
      const listingRef = ref(database, `listings/${id}`);
      const next = isUnavailable ? 'active' : 'unavailable';
      await update(listingRef, { status: next });
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  const handleApplyDiscount = async () => {
    try {
      const orig = parseFloat(price || '0');
      if (!orig || isNaN(orig)) return;
      const prev = previousPrice || price;
      const newPrice = Math.max(0, parseFloat((orig * (1 - (discountValue || 0) / 100)).toFixed(2))).toString();
      const listingRef = ref(database, `listings/${id}`);
      await update(listingRef, {
        price: newPrice,
        previousPrice: prev,
        onSale: true,
        discountPercent: discountValue || 0,
      });
    } catch (error) {
      console.error('Erro ao aplicar promoção:', error);
    }
  };

  const handleRemoveDiscount = async () => {
    try {
      const listingRef = ref(database, `listings/${id}`);
      if (onSale && previousPrice) {
        await update(listingRef, { price: previousPrice, previousPrice: null, onSale: false, discountPercent: null });
      } else {
        await update(listingRef, { onSale: false, discountPercent: null });
      }
    } catch (error) {
      console.error('Erro ao remover promoção:', error);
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

  const shareUrls = () => {
    const shareText = description || title;
    const shareUrl = `${window.location.origin}/listing/${id}`;
    const t = encodeURIComponent(shareText);
    const u = encodeURIComponent(shareUrl);
    return {
      wa: `https://wa.me/?text=${t}%20${u}`,
      fb: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      tg: `https://t.me/share/url?url=${u}&text=${t}`,
      ig: `https://www.instagram.com/`,
      mail: `mailto:?subject=${encodeURIComponent('Ver este produto')}&body=${t}%0A%0A${u}`,
      link: shareUrl,
    };
  };

  return (
    <div className={`${styles.card} ${styles[viewMode]}`}>
      <div className={styles.cardContent}>
        <div className={styles.imageContainer}>
          <img src={imgSrc} alt={title} className={styles.image} loading="lazy" decoding="async" referrerPolicy="no-referrer" crossOrigin="anonymous" onError={() => setImgSrc(fallbackImg)} />
        </div>
        
        <div className={styles.info}>
          <div className={styles.headerRow}>
            <h3 className={styles.title}>{title}</h3>
            <span className={`${styles.statusBadge} ${styles[statusKey]}`}>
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
      
      {showActions && actionsVariant !== 'none' && (
        <div className={styles.actions}>
          {(actionsVariant === 'all' || actionsVariant === 'manage_only') && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="number"
                  min={0}
                  max={90}
                  step={1}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(parseInt(e.target.value || '0', 10))}
                  style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)', width: 80 }}
                />
                <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>%</span>
                <button className={styles.markUnavailableBtn} onClick={handleApplyDiscount}>
                  Aplicar % no produto
                </button>
                <button className={styles.shareBtn} onClick={handleRemoveDiscount}>
                  Remover % do produto
                </button>
              </div>
              <button className={styles.markUnavailableBtn} onClick={handleToggleAvailability}>
                {isUnavailable ? '✓ Marcar como disponível' : '✗ Marcar como indisponível'}
              </button>
            </>
          )}
          {actionsVariant !== 'manage_only' && (
            <>
              <div className={styles.moreMenu}>
                <button className={styles.shareBtn} onClick={() => setShowShareMenu(!showShareMenu)}>
                  Compartilhar
                </button>
                {showShareMenu && (
                  <div className={styles.menuDropdown}>
                    <button onClick={() => { openExternalLink(shareUrls().wa); setShowShareMenu(false); }}>WhatsApp</button>
                    <button onClick={() => { openExternalLink(shareUrls().fb); setShowShareMenu(false); }}>Facebook</button>
                    <button onClick={() => { navigator.clipboard.writeText(shareUrls().link); openExternalLink(shareUrls().ig); setShowShareMenu(false); }}>Instagram</button>
                    <button onClick={() => { openExternalLink(shareUrls().tg); setShowShareMenu(false); }}>Telegram</button>
                    <button onClick={() => { openExternalLink(shareUrls().mail); setShowShareMenu(false); }}>Email</button>
                    <button onClick={() => { navigator.clipboard.writeText(shareUrls().link); setShowShareMenu(false); }}>Copiar link</button>
                    <button onClick={() => { handleShare(); setShowShareMenu(false); }}>Compartilhar (nativo)</button>
                  </div>
                )}
              </div>
              <button
                className={styles.chatBtn}
                onClick={() =>
                  router.push(
                    `/start-conversation?listingId=${encodeURIComponent(
                      id
                    )}&title=${encodeURIComponent(title)}&auto=1`
                  )
                }
              >
                💬 Conversar
              </button>
            </>
          )}
          {actionsVariant === 'all' && (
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
          )}
        </div>
      )}
    </div>
  );
};

export default ProductCard;
