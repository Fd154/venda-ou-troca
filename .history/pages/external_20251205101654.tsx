'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function ExternalViewer() {
  const router = useRouter();

  useEffect(() => {
    const q = typeof router.query.url === 'string' ? router.query.url : '';
    if (q) {
      window.location.href = q;
    }
  }, [router.query.url]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-primary)', color: 'var(--text-secondary)' }}>
      Redirecionando...
    </div>
  );
}
