'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useRouter } from 'next/router';
import styles from '../styles/CreateListing.module.css';
import { useAuth } from './AuthProvider';

interface CreateListingProps {
  listingId?: string;
  initialData?: {
    title: string;
    price: string;
    image: string;
    description: string;
    details?: string; // Add optional details
    status: string;
  };
}

const CreateListing: React.FC<CreateListingProps> = ({ listingId, initialData }) => {
  const router = useRouter();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    price: initialData?.price || '',
    image: initialData?.image || '',
    description: initialData?.description || '',
    details: initialData?.details || '', // Novo campo
    status: initialData?.status || 'active',
  });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  

  const saveListing = async (overrideStatus?: string) => {
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    // validação mais flexível de imagem (http/https, data:, www., domínio sem protocolo)
    const img = (formData.image || '').trim();
    const isValid = (
      /^https?:\/\/.+/i.test(img) ||
      img.startsWith('data:image/') ||
      img.startsWith('www.') ||
      /^[a-z0-9.-]+\.[a-z]{2,}([/:].*)?$/i.test(img)
    );
    if (!img || !isValid) {
      setLoading(false);
      setErrorMessage('Link de imagem inválido. Use http(s), data:image, www. ou domínio (ex: exemplo.com/img.jpg)');
      return;
    }

    try {
      const listingData: any = {
        title: formData.title,
        price: formData.price,
        image: formData.image,
        description: formData.description,
        details: formData.details, // Novo campo
        status: overrideStatus || formData.status,
      };

      if (user) {
        listingData.user_id = user.id;
      }

      if (listingId) {
        const { error } = await supabase
          .from('listings')
          .update(listingData)
          .eq('id', listingId);
        
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('listings')
          .insert([listingData]);
        
        if (error) throw error;
      }

      setSuccessMessage(
        overrideStatus === 'draft'
          ? 'Rascunho salvo com sucesso!'
          : 'Anúncio publicado com sucesso!'
      );

      // pequena pausa para o usuário ver a mensagem antes de redirecionar
      if (overrideStatus !== 'draft') {
        setTimeout(() => {
          router.push('/listings');
        }, 800);
      }
    } catch (error: any) {
      console.error('Erro ao salvar classificado:', error);
      const msg = String(error?.message || '').toLowerCase();
      if (msg.includes('policy') || msg.includes('security') || msg.includes('permission')) {
        setErrorMessage(
          'Permissão negada ao escrever em listings. Faça login como admin ou verifique as permissões.'
        );
      } else {
        setErrorMessage('Erro ao salvar classificado. Verifique sua conexão e tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveListing();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          {listingId ? 'Editar classificado' : 'Criar novo classificado'}
        </h1>
        <button 
          className={styles.cancelBtn}
          onClick={() => router.push('/listings')}
        >
          Cancelar
        </button>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="title" className={styles.label}>
            Título do anúncio *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={styles.input}
            placeholder="Ex: Tocha Mig Handytorch 360 3 Metros Esab"
            required
          />
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label htmlFor="price" className={styles.label}>
              Preço (R$) *
            </label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              className={styles.input}
              placeholder="380"
              min="0"
              step="0.01"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="status" className={styles.label}>
              Status *
            </label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className={styles.select}
              required
            >
              <option value="active">Em estoque</option>
              <option value="pending">Pendente</option>
              <option value="unavailable">Indisponível</option>
              <option value="sold">Vendido</option>
              <option value="draft">Rascunho</option>
            </select>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="image" className={styles.label}>
            Link da imagem *
          </label>
          <input
            type="url"
            id="image"
            name="image"
            value={formData.image}
            onChange={handleChange}
            className={styles.input}
            placeholder="https://exemplo.com/imagem.jpg"
            required
          />
      {formData.image && (
        <div className={styles.imagePreview}>
          <img
            src={(function(){
              let input = (formData.image || '').trim().replace(/^['"]|['"]$/g, '');
              if (!input) return '';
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
              try {
                if (input.startsWith('/') || input.startsWith('data:image/')) return input;
                const u = new URL(input);
                return `https://images.weserv.nl/?url=${encodeURIComponent(u.host + u.pathname + u.search)}`;
              } catch {
                return encodeURI(input);
              }
            })()}
            alt="Preview"
            className={styles.previewImg}
            referrerPolicy="no-referrer"
          />
        </div>
      )}
        </div>

        {(errorMessage || successMessage) && (
          <div
            className={
              errorMessage ? styles.feedbackError : styles.feedbackSuccess
            }
          >
            {errorMessage || successMessage}
          </div>
        )}

        <div className={styles.formGroup}>
          <label htmlFor="description" className={styles.label}>
            Descrição *
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            className={styles.textarea}
            placeholder="Descreva seu produto em detalhes..."
            rows={6}
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="details" className={styles.label}>
            Especificações / Detalhes (Opcional)
          </label>
          <textarea
            id="details"
            name="details"
            value={formData.details}
            onChange={handleChange}
            className={styles.textarea}
            rows={4}
            placeholder="Ex: Dimensões: 10x20cm, Peso: 500g, Material: Aço..."
          />
        </div>

        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.saveDraftBtn}
            disabled={loading}
            onClick={() => {
              saveListing('draft');
            }}
          >
            Salvar como rascunho
          </button>
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={loading}
          >
            {loading ? 'Salvando...' : listingId ? 'Atualizar' : 'Publicar anúncio'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateListing;
