'use client';

import React, { useState } from 'react';
import Layout from '../components/Layout';
import ProtectedLayout from '../components/ProtectedLayout';
import { useAuth } from '../components/AuthProvider';
import { supabase } from '../lib/supabaseClient';

export default function ImageLinkGeneratorPage() {
  const { user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [url, setUrl] = useState('');
  const [dataUrl, setDataUrl] = useState('');
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    setUrl('');
    setDataUrl('');
    setError('');
    if (f) {
      const reader = new FileReader();
      reader.onload = () => {
        const v = typeof reader.result === 'string' ? reader.result : '';
        setDataUrl(v || '');
      };
      reader.readAsDataURL(f);
    }
  };

  const handleUpload = async () => {
    try {
      setError('');
      setUrl('');
      if (!file) {
        setError('Selecione uma imagem.');
        return;
      }
      setUploading(true);
      const safeName = (file.name || 'imagem').replace(/[^a-zA-Z0-9._-]/g, '_');
      
      // Organiza por user_id se disponível
      const path = user 
        ? `anuncios/${user.id}/${Date.now()}_${safeName}`
        : `${Date.now()}_${safeName}`;
      
      const { data, error } = await supabase.storage
        .from('uploads')
        .upload(path, file);

      if (error) throw error;

      const { data: publicData } = supabase.storage
        .from('uploads')
        .getPublicUrl(path);

      setUrl(publicData.publicUrl);
    } catch (e: any) {
      console.error(e);
      setError('Falha ao enviar imagem.');
    } finally {
      setUploading(false);
    }
  };

  const handleCopy = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      alert('Link copiado!');
    } catch {}
  };

  return (
    <ProtectedLayout>
      <Layout>
      <div style={{ maxWidth: 800, margin: '0 auto', padding: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
          Gerar link de imagem
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
          Envie uma imagem e obtenha um link para usar ao criar anúncios.
        </p>

        <div style={{ display: 'grid', gap: 12 }}>
          <input type="file" accept="image/*" onChange={handleFileChange} />
          <button
            onClick={handleUpload}
            disabled={uploading || !file}
            style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
          >
            {uploading ? 'Enviando...' : 'Enviar e gerar link'}
          </button>

          {error && (
            <div style={{ color: 'var(--accent-red)' }}>{error}</div>
          )}

          {url && (
            <div style={{ border: '1px solid var(--border-color)', borderRadius: 12, padding: 12, background: 'var(--bg-secondary)' }}>
              <div style={{ marginBottom: 10, color: 'var(--text-secondary)' }}>Link gerado:</div>
              <input
                type="text"
                readOnly
                value={url}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button
                  onClick={handleCopy}
                  style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                >
                  Copiar link
                </button>
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', textDecoration: 'none' }}
                >
                  Abrir imagem
                </a>
              </div>
            </div>
          )}

          {dataUrl && (
            <div style={{ border: '1px solid var(--border-color)', borderRadius: 12, padding: 12, background: 'var(--bg-secondary)' }}>
              <div style={{ marginBottom: 10, color: 'var(--text-secondary)' }}>Link alternativo (data:):</div>
              <input
                type="text"
                readOnly
                value={dataUrl}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button
                  onClick={async () => { await navigator.clipboard.writeText(dataUrl); alert('Link data: copiado!'); }}
                  style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                >
                  Copiar link data:
                </button>
                <a
                  href={dataUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', textDecoration: 'none' }}
                >
                  Abrir imagem
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
      </Layout>
    </ProtectedLayout>
  );
}
