'use client';

import React from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabaseClient';
import { openExternalLink } from '../utils/windowManager';
import { FaWhatsapp } from 'react-icons/fa';

export default function ClientesPage() {
  const router = useRouter();
  const [whatsappUrl, setWhatsappUrl] = React.useState<string>('');

  React.useEffect(() => {
    const fetchWhatsapp = async () => {
      const { data } = await supabase
        .from('perfis')
        .select('whatsapp_url')
        .limit(1)
        .single();
      if (data) {
        setWhatsappUrl(data.whatsapp_url || '');
      }
    };

    fetchWhatsapp();

    const channel = supabase
      .channel('profile_whatsapp')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'perfis' }, fetchWhatsapp)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <Layout>
      <div style={{ maxWidth: 800, margin: '40px auto', padding: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
          Área do Cliente
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
          Acesse o catálogo de produtos ou abra o chat para falar com a loja.
        </p>
        <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          <button
            onClick={() => router.push('/catalogo')}
            style={{
              padding: '18px 16px',
              borderRadius: 12,
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-secondary)',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <div style={{ fontSize: 32, marginBottom: 8 }}>🏠</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>Catálogo</div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Ver produtos disponíveis</div>
          </button>

          <button
            onClick={() => {
              const catalogHost = (process.env.NEXT_PUBLIC_CLIENT_HOST || 'catalogo-canal-de-vendas.web.app').trim();
              const catalogBase = `https://${catalogHost}`;
              const message = encodeURIComponent('Olá! Quero conversar com a loja. Catálogo: ' + catalogBase);
              const wa = whatsappUrl && whatsappUrl.trim() ? whatsappUrl.trim() : `https://wa.me/?text=${message}`;
              openExternalLink(wa);
            }}
            style={{
              padding: '18px 16px',
              borderRadius: 12,
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-secondary)',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <div style={{ fontSize: 32, marginBottom: 8 }}><FaWhatsapp size={32} /></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
              <FaWhatsapp size={18} /> Conversar
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Converse com a loja</div>
          </button>
        </div>
      </div>
    </Layout>
  );
}
