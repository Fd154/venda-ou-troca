'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useRouter } from 'next/router';
import styles from '../styles/CreateListing.module.css';
import { useAuth } from './AuthProvider';

interface CreateListingProps {
  listingId?: string;
  initialData?: {
    titulo: string;
    preco: string;
    imagem_url: string;
    descricao: string;
    marca: string;
    status: string;
  };
}

const CreateListing: React.FC<CreateListingProps> = ({ listingId, initialData }) => {
  const router = useRouter();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    titulo: initialData?.titulo || '',
    preco: initialData?.preco || '',
    imagem_url: initialData?.imagem_url || '',
    descricao: initialData?.descricao || '',
    marca: initialData?.marca || '',
    status: initialData?.status || 'Novo',
  });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  

  const saveListing = async (overrideStatus?: string) => {
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    // validação mais flexível de imagem (http/https, data:, www., domínio sem protocolo)
    const img = (formData.imagem_url || '').trim();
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
        titulo: formData.titulo,
        preco: formData.preco,
        imagem_url: formData.imagem_url,
        descricao: formData.descricao,
        marca: formData.marca,
        status: overrideStatus || formData.status,
      };

      if (user) {
        listingData.user_id = user.id;
      } else {
        throw new Error('Usuário não autenticado. Faça login para criar um anúncio.');
      }

      if (listingId) {
        const { error } = await supabase
          .from('listings')
          .update(listingData)
          .eq('id', listingId);
        
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('listings')
          .insert([listingData])
          .select(); // Retorna os dados inseridos para verificação
        
        if (error) throw error;
      }

      setSuccessMessage(
        overrideStatus === 'Rascunho'
          ? 'Rascunho salvo com sucesso!'
          : 'Anúncio publicado com sucesso!'
      );

      // pequena pausa para o usuário ver a mensagem antes de redirecionar
      if (overrideStatus !== 'Rascunho') {
        setTimeout(() => {
          router.push('/listings');
        }, 800);
      }
    } catch (error: any) {
      console.error('Erro detalhado (JSON):', JSON.stringify(error, null, 2));
      const msg = String(error?.message || '').toLowerCase();
      const errorDetails = error?.details || error?.hint || '';
      
      if (msg.includes('policy') || msg.includes('security') || msg.includes('permission')) {
        setErrorMessage(
          'Permissão negada. Verifique se você está logado e tem permissão.'
        );
      } else if (msg.includes('duplicate key') || msg.includes('unique constraint') || error.code === '23505' || error.status === 409) {
        setErrorMessage(
          `Erro de conflito: Parece que já existe um registro único com esses dados. (${errorDetails || error.message})`
        );
      } else if (msg.includes('column') || msg.includes('does not exist')) {
        setErrorMessage(
          `Erro de estrutura no banco de dados: ${error.message}. (Coluna inexistente?)`
        );
      } else if (error.status === 406) {
        setErrorMessage(
          `Erro 406 (Not Acceptable): O servidor não aceitou o formato da resposta. Tente novamente.`
        );
      } else {
        setErrorMessage(`Erro ao salvar: ${error.message} ${errorDetails ? `(${errorDetails})` : ''}`);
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
          <label htmlFor="titulo" className={styles.label}>
            Título do anúncio *
          </label>
          <input
            type="text"
            id="titulo"
            name="titulo"
            value={formData.titulo}
            onChange={handleChange}
            className={styles.input}
            placeholder="Ex: Tocha Mig Handytorch 360 3 Metros Esab"
            required
          />
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label htmlFor="preco" className={styles.label}>
              Preço (R$) *
            </label>
            <input
              type="number"
              id="preco"
              name="preco"
              value={formData.preco}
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
              <option value="Novo">Novo</option>
              <option value="Usado">Usado</option>
            </select>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="marca" className={styles.label}>
            Marca *
          </label>
          <input
            type="text"
            id="marca"
            name="marca"
            value={formData.marca}
            onChange={handleChange}
            className={styles.input}
            placeholder="Ex: Esab, Nardelli..."
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="imagem_url" className={styles.label}>
            Link da imagem *
          </label>
          <input
            type="url"
            id="imagem_url"
            name="imagem_url"
            value={formData.imagem_url}
            onChange={handleChange}
            className={styles.input}
            placeholder="https://exemplo.com/imagem.jpg"
            required
          />
      {formData.imagem_url && (
        <div className={styles.imagePreview}>
          <img
            src={(function(){
              let input = (formData.imagem_url || '').trim().replace(/^['"]|['"]$/g, '');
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
          <label htmlFor="descricao" className={styles.label}>
            Descrição *
          </label>
          <textarea
            id="descricao"
            name="descricao"
            value={formData.descricao}
            onChange={handleChange}
            className={styles.textarea}
            placeholder="Descreva seu produto em detalhes..."
            rows={6}
            required
          />
        </div>

        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.saveDraftBtn}
            disabled={loading}
            onClick={() => {
              saveListing('Rascunho');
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
