'use client';

import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import styles from '../styles/ProductCard.module.css';
import { useRouter } from 'next/router';
import { openExternalLink } from '../utils/windowManager';
import { FaWhatsapp } from 'react-icons/fa';
import { FaShareAlt, FaFacebook, FaTelegram, FaLink, FaEnvelope, FaInstagram } from 'react-icons/fa';

interface ProductCardProps {
  id: string;
  title: string;
  price: string;
  image: string;
  status: string;
  date: string;
  clicks: number;
  description?: string;
  marca?: string;
  onSale?: boolean;
  previousPrice?: string;
  discountPercent?: number;
  viewMode?: 'grid' | 'list';
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  showActions?: boolean;
  actionsVariant?: 'all' | 'share_chat_only' | 'share_only' | 'none' | 'manage_only';
  messageOverlay?: string;
  vendorName?: string; // Novo: nome do vendedor para marketplace global
  vendorUsername?: string; // Novo: username para link
  vendorWhatsapp?: string; // Novo: whatsapp do vendedor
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
  messageOverlay,
  vendorName,
  vendorUsername,
  vendorWhatsapp,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [discountValue, setDiscountValue] = useState<number>(typeof discountPercent === 'number' ? discountPercent : 10);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const fallbackImg = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'><rect width='100%' height='100%' fill='%231f2937'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-family='sans-serif' font-size='24'>Sem imagem</text></svg>";
  const normalizeImageUrl = (raw: string) => {
    let input = (raw || '').trim();
    input = input.replace(/^['"]|['"]$/g, '');
    if (!input) return '';
    if (input.startsWith('data:image/')) return input;
    const domainLike = /^[a-z0-9.-]+\.[a-z]{2,}([/:].*)?$/i;
    if (input.startsWith('www.') || domainLike.test(input)) {
      input = `https://${input}`;
    }
    if (input.includes('drive.google.com')) {
      const m = input.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || input.match(/id=([a-zA-Z0-9_-]+)/);
      const id = m && m[1] ? m[1] : undefined;
      if (id) input = `https://drive.google.com/uc?export=view&id=${id}`;
    } else if (/^[a-zA-Z0-9_-]{20,}$/.test(input)) {
      input = `https://drive.google.com/uc?export=view&id=${input}`;
    } else if (input.includes('dropbox.com')) {
      input = input.replace('?dl=0', '?raw=1');
    } else if (input.includes('1drv.ms') || input.includes('onedrive.live.com')) {
      input = input.includes('?') ? `${input}&download=1` : `${input}?download=1`;
    }
    return input;
  };
  const toProxy = (input: string) => {
    try {
      if (input.startsWith('/') || input.startsWith('data:image/')) return input;
      const u = new URL(input);
      return `https://images.weserv.nl/?url=${encodeURIComponent(u.host + u.pathname + u.search)}`;
    } catch {
      return input;
    }
  };
  const normalizedRaw = normalizeImageUrl(image);
  const proxiedUrl = normalizedRaw ? toProxy(normalizedRaw) : '';
  const [imgSrc, setImgSrc] = useState<string>(proxiedUrl || fallbackImg);
  const [triedDirect, setTriedDirect] = useState<boolean>(false);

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
      const next = isUnavailable ? 'active' : 'unavailable';
      await supabase
        .from('listings')
        .update({ status: next })
        .eq('id', id);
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
      
      await supabase
        .from('listings')
        .update({
          price: newPrice,
          previous_price: prev,
          on_sale: true,
          discount_percent: discountValue || 0,
        })
        .eq('id', id);
    } catch (error) {
      console.error('Erro ao aplicar promoção:', error);
    }
  };

  const handleRemoveDiscount = async () => {
    try {
      if (onSale && previousPrice) {
        await supabase
          .from('listings')
          .update({ 
            price: previousPrice, 
            previous_price: null, 
            on_sale: false, 
            discount_percent: null 
          })
          .eq('id', id);
      } else {
        await supabase
          .from('listings')
          .update({ 
            on_sale: false, 
            discount_percent: null 
          })
          .eq('id', id);
      }
    } catch (error) {
      console.error('Erro ao remover promoção:', error);
    }
  };

  const CLIENT_URL = process.env.NEXT_PUBLIC_CLIENT_URL?.trim();
  const clientHostEnv = (process.env.NEXT_PUBLIC_CLIENT_HOST || 'catalogo-canal-de-vendas.web.app').trim();
  const clientOrigin = typeof window !== 'undefined'
    ? (window.location.hostname.endsWith(clientHostEnv) ? window.location.origin : `https://${clientHostEnv}`)
    : `https://${clientHostEnv}`;
  const clientBase = CLIENT_URL && CLIENT_URL.startsWith('http') ? CLIENT_URL : clientOrigin;
  const handleShare = () => {
    const listingUrl = `${clientBase}/listing/${id}`;
    if (navigator.share) {
      navigator.share({
        title: title,
        text: description || title,
        url: listingUrl,
      });
    } else {
      navigator.clipboard.writeText(listingUrl);
      alert('Link copiado para a área de transferência!');
    }
  };

  const shareUrls = () => {
    const shareText = description || title;
    // Se tiver nome do vendedor, adiciona ao texto
    const textWithVendor = vendorName 
      ? `Olá ${vendorName}, vi seu anúncio "${shareText}" no Marketplace e tenho interesse.` 
      : `Olá, vi o anúncio "${shareText}" no Marketplace e tenho interesse.`;

    const shareUrl = `${clientBase}/listing/${id}`;
    const t = encodeURIComponent(textWithVendor);
    const u = encodeURIComponent(shareUrl);
    
    // Se tiver whatsapp do vendedor, usa ele para o link 'wa' (contato direto)
    // Se não, usa o link de compartilhamento genérico
    const cleanPhone = vendorWhatsapp ? vendorWhatsapp.replace(/\D/g, '') : '';
    const waLink = cleanPhone 
      ? `https://wa.me/55${cleanPhone}?text=${t}%20${u}`
      : `https://wa.me/?text=${t}%20${u}`;

    return {
      wa: waLink,
      fb: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      tg: `https://t.me/share/url?url=${u}&text=${t}`,
      ig: `https://www.instagram.com/`,
      mail: `mailto:?subject=${encodeURIComponent('Interesse no anúncio')}&body=${t}%0A%0A${u}`,
      link: shareUrl,
    };
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Prevent navigation if clicking on specific interactive elements if needed, 
    // but usually stopPropagation on those elements is better.
    router.push(`/listing/${id}`);
  };

  return (
    <div 
      className={`${styles.card} ${styles[viewMode]}`} 
      onClick={handleCardClick}
      style={{ cursor: 'pointer' }}
    >
      <div className={styles.cardContent}>
        <div className={styles.imageContainer}>
          {messageOverlay && actionsVariant !== 'manage_only' ? (
            <div className={styles.messageOverlay}>
              {messageOverlay}
            </div>
          ) : (
            <img
              src={imgSrc}
              alt={title}
              className={styles.image}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
              onError={() => {
                if (!triedDirect && proxiedUrl.includes('images.weserv.nl')) {
                  setTriedDirect(true);
                  setImgSrc(normalizedRaw || fallbackImg);
                } else {
                  setImgSrc(fallbackImg);
                }
              }}
            />
          )}
        </div>
        
        <div className={styles.info}>
          <div className={styles.headerRow}>
            <h3 className={styles.title}>{description || title}</h3>
            {(() => {
              try {
                const d = new Date(date);
                const ms = Date.now() - d.getTime();
                const twoDays = 2 * 24 * 60 * 60 * 1000;
                const isNew = isFinite(ms) && ms >= 0 && ms <= twoDays;
                return isNew ? <span className={styles.newBadge}>Novo</span> : null;
              } catch {
                return null;
              }
            })()}
            <span className={`${styles.statusBadge} ${styles[statusKey]}`}>
              {status}
            </span>
          </div>

          {vendorName && (
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                🏠 Loja:
              </span>
              {vendorUsername ? (
                <a 
                  href={`/${vendorUsername}`} 
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                  style={{ color: 'var(--accent-blue)', textDecoration: 'none', fontWeight: 600 }}
                >
                  {vendorName}
                </a>
              ) : (
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{vendorName}</span>
              )}
            </div>
          )}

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
          
          
          
          <div className={styles.engagement}>
            <span className={styles.infoIcon}>ℹ️</span>
            Anunciado no Marketplace • {clicks} cliques no classificado
          </div>
        </div>
      </div>
      
      {showActions && actionsVariant !== 'none' && (
        <div className={styles.actions} onClick={(e) => e.stopPropagation()}>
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
              {actionsVariant === 'manage_only' && (
                <>
                  <button className={styles.shareBtn} onClick={() => openExternalLink(shareUrls().wa)}>
                    🤝 WhatsApp
                  </button>
                  {onEdit && (
                    <button className={styles.chatBtn} onClick={() => onEdit(id)}>
                      ✏️ Editar anúncio
                    </button>
                  )}
                  {onDelete && (
                    <button className={styles.markUnavailableBtn} onClick={() => onDelete(id)}>
                      🗑️ Excluir anúncio
                    </button>
                  )}
                </>
              )}
            </>
          )}
          {actionsVariant !== 'manage_only' && (
            <>
              <div className={styles.moreMenu}>
                <button className={`${styles.shareBtn} ${styles.sharePrimaryBtn}`} onClick={() => setShowShareMenu(!showShareMenu)}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <FaShareAlt size={16} /> Compartilhar
                  </span>
                </button>
                {showShareMenu && (
                  <div className={styles.menuDropdown}>
                    <button onClick={() => { openExternalLink(shareUrls().wa); setShowShareMenu(false); }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><FaWhatsapp size={16} /> WhatsApp</span>
                    </button>
                    <button onClick={() => { openExternalLink(shareUrls().fb); setShowShareMenu(false); }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><FaFacebook size={16} /> Facebook</span>
                    </button>
                    <button onClick={() => { openExternalLink(shareUrls().tg); setShowShareMenu(false); }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><FaTelegram size={16} /> Telegram</span>
                    </button>
                    <button onClick={() => { openExternalLink(shareUrls().mail); setShowShareMenu(false); }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><FaEnvelope size={16} /> Email</span>
                    </button>
                    <button onClick={async () => { await navigator.clipboard.writeText(shareUrls().link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><FaLink size={16} /> {copied ? 'Copiado!' : 'Copiar link'}</span>
                    </button>
                    <button onClick={() => { handleShare(); setShowShareMenu(false); }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><FaShareAlt size={16} /> Compartilhar (nativo)</span>
                    </button>
                  </div>
                )}
              </div>
              {(actionsVariant === 'share_chat_only' || actionsVariant === 'all') && (
                <button
                  className={styles.chatBtn}
                  onClick={() => openExternalLink(shareUrls().wa)}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <FaWhatsapp size={16} /> Conversar
                  </span>
                </button>
              )}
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
