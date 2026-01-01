'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../../lib/supabaseClient';
import Layout from '../../components/Layout';

interface Listing {
  id: string;
  title: string;
  price: string;
  image: string;
  status: string;
  date: string;
  clicks: number;
  description?: string;
  details?: string; // Novo campo
  onSale?: boolean;
  previousPrice?: string;
  discountPercent?: number;
  userId?: string; // Para buscar o vendedor
}

interface VendorProfile {
  storeName: string;
  username: string;
  displayName?: string;
}

export default function ListingDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [listing, setListing] = useState<Listing | null>(null);
  const [vendor, setVendor] = useState<VendorProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!id || typeof id !== 'string') return;
      try {
        const { data, error } = await supabase
          .from('listings')
          .select('*')
          .eq('id', id)
          .single();

        if (data) {
          setListing({
            id: data.id,
            title: data.title,
            price: data.price,
            image: data.image,
            status: data.status,
            date: data.created_at,
            clicks: data.clicks,
            description: data.description,
            details: data.details, // Novo campo
            onSale: data.on_sale,
            previousPrice: data.previous_price,
            discountPercent: data.discount_percent,
            userId: data.user_id
          });
          document.title = data.title ? `Anúncio: ${data.title}` : 'Anúncio';

          // Buscar vendedor
          if (data.user_id) {
            const { data: profile } = await supabase
              .from('perfis')
              .select('nome_loja, username, display_name')
              .eq('id', data.user_id)
              .single();
            
            if (profile) {
              setVendor({
                storeName: profile.nome_loja,
                username: profile.username,
                displayName: profile.display_name
              });
            }
          }
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (!id || typeof id !== 'string') {
    return (
      <Layout>
        <p style={{ padding: 24 }}>Anúncio não encontrado.</p>
      </Layout>
    );
  }

  if (loading) {
    return (
      <Layout>
        <p style={{ padding: 24 }}>Carregando anúncio...</p>
      </Layout>
    );
  }

  if (!listing) {
    return (
      <Layout>
        <p style={{ padding: 24 }}>Este anúncio não existe ou foi removido.</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
        <div style={{ border: '1px solid var(--border-color)', borderRadius: 12, background: 'var(--bg-secondary)', padding: 16 }}>
          <img src={listing.image || '/placeholder-image.jpg'} alt={listing.title} style={{ width: '100%', borderRadius: 12, objectFit: 'cover', maxHeight: 420 }} />
        </div>
        <div style={{ border: '1px solid var(--border-color)', borderRadius: 12, background: 'var(--bg-secondary)', padding: 16 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>{listing.title}</h1>
          {vendor && (
             <div style={{ fontSize: 14, color: '#666', marginBottom: 12 }}>
               Vendido por: <a href={`/${vendor.username}`} style={{ color: 'var(--accent-color)', textDecoration: 'none', fontWeight: 500 }}>{vendor.storeName || vendor.displayName || 'Loja'}</a>
             </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>R${listing.price}</span>
            {listing.onSale && listing.previousPrice && (
              <>
                <span style={{ textDecoration: 'line-through', color: 'var(--text-secondary)' }}>R${listing.previousPrice}</span>
                {typeof listing.discountPercent === 'number' && (
                  <span style={{ color: 'var(--accent-blue)', fontWeight: 700 }}>-{listing.discountPercent}%</span>
                )}
              </>
            )}
          </div>
          {listing.description && (
            <p style={{ color: 'var(--text-secondary)' }}>{listing.description}</p>
          )}

          {listing.details && (
            <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>Especificações / Detalhes</h3>
              <p style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{listing.details}</p>
            </div>
          )}

          <div style={{ marginTop: 12, color: 'var(--text-secondary)' }}>Status: {listing.status}</div>
          <div style={{ marginTop: 8, color: 'var(--text-secondary)' }}>Anunciado em {new Date(listing.date).toLocaleDateString('pt-BR')}</div>
        </div>
      </div>
    </Layout>
  );
}

