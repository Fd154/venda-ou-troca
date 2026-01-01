'use client';

import React from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';

export default function ClientesPage() {
  const router = useRouter();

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
            onClick={() => router.push('/clientes/explore')}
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
            onClick={() => router.push('/chat')}
            style={{
              padding: '18px 16px',
              borderRadius: 12,
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-secondary)',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <div style={{ fontSize: 32, marginBottom: 8 }}>💬</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>Chat</div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Converse com a loja</div>
          </button>
        </div>
      </div>
    </Layout>
  );
}
