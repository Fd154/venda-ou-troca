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
  onSale?: boolean;
  previousPrice?: string;
  discountPercent?: number;
  userId?: string; // Para buscar o vendedor
  marca?: string;
}

interface VendorProfile {
  storeName: string;
  username: string;
  whatsapp?: string;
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
        // Busca da tabela 'listings' e faz join com 'perfis'
        // Buscando nome_loja, display_name, username e whatsapp
        const { data, error } = await supabase
          .from('listings')
          .select('*, perfis(nome_loja, display_name, username, whatsapp)')
          .eq('id', id)
          .single();

        if (data) {
          setListing({
            id: data.id,
            title: data.titulo || data.title,
            price: data.preco || data.price,
            image: data.imagem_url || data.image,
            status: data.status,
            date: data.created_at,
            clicks: 0,
            description: data.descricao || data.description,
            marca: data.marca,
            onSale: false,
            previousPrice: undefined,
            discountPercent: 0,
            userId: data.user_id
          });
          document.title = (data.titulo || data.title) ? `Anúncio: ${data.titulo || data.title}` : 'Anúncio';

          // Extrair dados do vendedor diretamente do join
          if (data.perfis) {
             const profile = data.perfis; 
             // Prioridade: nome_loja -> display_name -> username -> 'Vendedor Particular'
             const storeName = profile.nome_loja || profile.display_name || profile.username || 'Vendedor Particular';
             
             setVendor({
                storeName: storeName,
                username: profile.username,
                whatsapp: profile.whatsapp
             });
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
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
          Classificado não encontrado.
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '24px 16px' }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'minmax(300px, 1fr) 1fr', 
          gap: 32,
          alignItems: 'start'
        }}>
          {/* Imagem */}
          <div style={{ 
            backgroundColor: '#1e1e1e', 
            borderRadius: 8, 
            overflow: 'hidden',
            aspectRatio: '1/1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {listing.image ? (
              <img 
                src={listing.image} 
                alt={listing.title} 
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  objectFit: 'contain' 
                }} 
              />
            ) : (
              <div style={{ color: '#666' }}>Sem imagem</div>
            )}
          </div>

          {/* Detalhes */}
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 600, marginBottom: 16 }}>
              {listing.title}
            </h1>

            <div style={{ 
              fontSize: '2.5rem', 
              fontWeight: 700, 
              color: 'var(--primary)', 
              marginBottom: 24 
            }}>
              R$ {listing.price}
            </div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
              <span style={{ 
                padding: '4px 12px', 
                backgroundColor: 'var(--card-bg)', 
                borderRadius: 16,
                fontSize: '0.9rem',
                border: '1px solid var(--border)'
              }}>
                {listing.status}
              </span>
              {listing.marca && (
                <span style={{ 
                  padding: '4px 12px', 
                  backgroundColor: 'var(--card-bg)', 
                  borderRadius: 16,
                  fontSize: '0.9rem',
                  border: '1px solid var(--border)'
                }}>
                  Marca: {listing.marca}
                </span>
              )}
            </div>

            <div style={{ marginBottom: 32 }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: 12 }}>Descrição</h3>
              <p style={{ 
                whiteSpace: 'pre-wrap', 
                color: 'var(--text-secondary)',
                lineHeight: 1.6 
              }}>
                {listing.description || 'Sem descrição.'}
              </p>
            </div>

            {vendor && (
              <div style={{ 
                padding: 24, 
                backgroundColor: 'var(--card-bg)', 
                borderRadius: 8,
                border: '1px solid var(--border)'
              }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Vendido por</h3>
                <div style={{ fontSize: '1.2rem', fontWeight: 600 }}>
                  {vendor.storeName}
                </div>
                {vendor.username && (
                  <div style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
                    @{vendor.username}
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <button
                    onClick={() => router.push(`/start-conversation?listingId=${listing.id}&title=${encodeURIComponent(listing.title)}&auto=1`)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: 'var(--accent-blue)',
                      color: 'white',
                      border: 'none',
                      borderRadius: 8,
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    Chat
                  </button>

                  {vendor.whatsapp && (
                    <button
                      onClick={() => {
                        const phone = vendor.whatsapp?.replace(/\D/g, '');
                        const text = encodeURIComponent(`Olá, vi seu anúncio "${listing.title}" no Venda ou Troca e gostaria de mais informações.`);
                        window.open(`https://wa.me/55${phone}?text=${text}`, '_blank');
                      }}
                      style={{
                        width: '100%',
                        padding: '12px',
                        backgroundColor: '#25D366',
                        color: 'white',
                        border: 'none',
                        borderRadius: 8,
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8
                      }}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                      WhatsApp
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
