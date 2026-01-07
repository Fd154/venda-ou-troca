'use client';

import React from 'react';
import ProductCard from './ProductCard';
import styles from '../styles/ProductListings.module.css';

interface Listing {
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
  vendorName?: string;
  vendorUsername?: string;
}

interface ProductListingsProps {
  listings: Listing[];
  viewMode?: 'grid' | 'list';
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  hideActions?: boolean;
  actionsVariant?: 'all' | 'share_chat_only' | 'share_only' | 'none' | 'manage_only';
  messageOverlay?: string;
}

const ProductListings: React.FC<ProductListingsProps> = ({ 
  listings, 
  viewMode = 'list',
  onEdit,
  onDelete,
  hideActions = false,
  actionsVariant = 'all',
  messageOverlay,
}) => {
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  };

  const getStatusText = (status: string) => {
    const statusMap: { [key: string]: string } = {
      'active': 'Em estoque',
      'pending': 'Pendente',
      'sold': 'Vendido',
      'unavailable': 'Indisponível',
      'draft': 'Rascunho',
      'Novo': 'Novo',
      'Usado': 'Usado',
    };
    return statusMap[status] || status;
  };

  return (
    <div className={`${styles.listingsContainer} ${styles[viewMode]}`}>
      {listings.length === 0 ? (
        <div className={styles.emptyState}>
          <p>Nenhum classificado encontrado. Crie seu primeiro classificado!</p>
        </div>
      ) : (
        listings.map((listing) => (
          <ProductCard
            key={listing.id}
            id={listing.id}
            title={listing.title}
            price={listing.price}
            image={listing.image}
            status={getStatusText(listing.status || 'active')}
            date={formatDate(listing.date)}
            clicks={listing.clicks || 0}
            description={listing.description}
            onSale={listing.onSale}
            previousPrice={listing.previousPrice}
            discountPercent={listing.discountPercent}
            vendorName={listing.vendorName}
            vendorUsername={listing.vendorUsername}
            viewMode={viewMode}
            onEdit={onEdit}
            onDelete={onDelete}
            showActions={!hideActions}
            actionsVariant={actionsVariant}
            messageOverlay={messageOverlay}
          />
        ))
      )}
    </div>
  );
};

export default ProductListings;
