import React, { useState } from 'react';
import styles from '../styles/CatalogCard.module.css';
import { FiCopy, FiCheck, FiExternalLink } from 'react-icons/fi';
import { FaWhatsapp, FaFacebook, FaTelegramPlane } from 'react-icons/fa';

interface CatalogCardProps {
  username: string;
}

const CatalogCard: React.FC<CatalogCardProps> = ({ username }) => {
  const [copied, setCopied] = useState(false);

  // Generate URL (client-side only to access window)
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const catalogUrl = `${origin}/${username}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(catalogUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const shareMessage = `Confira meu catálogo de produtos no Venda ou Troca: ${catalogUrl}`;
  const encodedMessage = encodeURIComponent(shareMessage);
  const encodedUrl = encodeURIComponent(catalogUrl);

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>🚀 Seu Catálogo está Online!</h3>
        <p className={styles.description}>
          Divulgue seu link exclusivo para alcançar mais clientes.
        </p>
      </div>

      <div className={styles.linkContainer}>
        <div className={styles.url}>
          {catalogUrl}
        </div>
        <button 
          className={`${styles.copyBtn} ${copied ? styles.copied : ''}`}
          onClick={handleCopy}
          title="Copiar link"
        >
          {copied ? <FiCheck size={16} /> : <FiCopy size={16} />}
          {copied ? 'Copiado!' : 'Copiar'}
        </button>
        <a 
          href={catalogUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          style={{ color: '#fff', display: 'flex', alignItems: 'center' }}
          title="Abrir catálogo"
        >
          <FiExternalLink size={20} />
        </a>
      </div>

      <div className={styles.shareSection}>
        <span className={styles.shareLabel}>Compartilhar:</span>
        <div className={styles.shareButtons}>
          <a
            href={`https://wa.me/?text=${encodedMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.shareBtn} ${styles.whatsapp}`}
            title="Compartilhar no WhatsApp"
          >
            <FaWhatsapp size={20} />
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.shareBtn} ${styles.facebook}`}
            title="Compartilhar no Facebook"
          >
            <FaFacebook size={20} />
          </a>
          <a
            href={`https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent('Confira meu catálogo!')}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.shareBtn} ${styles.telegram}`}
            title="Compartilhar no Telegram"
          >
            <FaTelegramPlane size={20} />
          </a>
        </div>
      </div>
    </div>
  );
};

export default CatalogCard;
