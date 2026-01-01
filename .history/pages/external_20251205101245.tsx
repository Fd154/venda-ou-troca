'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/router';

export default function ExternalViewer() {
  const router = useRouter();
  const src = useMemo(() => {
    const q = typeof router.query.url === 'string' ? router.query.url : '';
    return q || 'about:blank';
  }, [router.query.url]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg-primary)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
        <div style={{ fontWeight: 700 }}>Navegador externo</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <a href={src} target="_blank" rel="noopener noreferrer" style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>Abrir em nova guia</a>
          <button onClick={() => router.back()} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>Voltar</button>
        </div>
      </div>
      <iframe title="external-viewer" src={src} style={{ flex: 1, border: 'none', background: 'var(--bg-primary)' }} />
    </div>
  );
}

