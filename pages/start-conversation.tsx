'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';
import Layout from '../components/Layout';

const StartConversationPage: React.FC = () => {
  const router = useRouter();
  const { listingId, title, auto } = router.query;
  const [customerName, setCustomerName] = useState('');
  const [initialMessage, setInitialMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (typeof title === 'string') {
      document.title = `Conversar sobre: ${title}`;
    }
  }, [title]);

  const beginConversation = async (name: string, message: string) => {
    if (!listingId || typeof listingId !== 'string' || !title || typeof title !== 'string') {
      return;
    }

    setSaving(true);

    try {
      const timestamp = new Date().toISOString();
      
      const { data: convData, error: convError } = await supabase
        .from('conversations')
        .insert({
          listing_id: listingId,
          listing_title: title,
          customer_name: name.trim(),
          status: 'open',
          last_message: message.trim(),
          last_sender: 'client',
          last_timestamp: timestamp,
        })
        .select()
        .single();

      if (convError || !convData) throw convError || new Error('Failed to create conversation');
      const conversationId = convData.id;

      await supabase.from('messages').insert({
        conversation_id: conversationId,
        text: message.trim(),
        sender: 'client',
        timestamp,
      });

      const { data: listingData } = await supabase
        .from('listings')
        .select('clicks')
        .eq('id', listingId)
        .single();
      
      const currentClicks = listingData?.clicks || 0;
      
      await supabase
        .from('listings')
        .update({ clicks: currentClicks + 1 })
        .eq('id', listingId);

      router.push(`/chat?id=${conversationId}`);
    } catch (error) {
      console.error('Erro ao iniciar conversa:', error);
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !initialMessage.trim()) {
      return;
    }
    await beginConversation(customerName, initialMessage);
  };

  useEffect(() => {
    if (auto === '1' && typeof listingId === 'string') {
      const name = 'Cliente';
      const adUrl = `${window.location.origin}/listing/${listingId}`;
      const msg = `Olá! Tenho interesse neste anúncio: ${typeof title === 'string' ? title : ''}. Link: ${adUrl}`;
      setCustomerName(name);
      setInitialMessage(msg);
      beginConversation(name, msg);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, listingId, title]);

  if (!listingId || typeof listingId !== 'string') {
    return (
      <Layout>
        <p style={{ padding: 24 }}>
          Nenhum anúncio selecionado. Volte e escolha um anúncio para iniciar uma conversa.
        </p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
          Conversar sobre o anúncio
        </h1>
        <p style={{ marginBottom: 16, color: 'var(--text-secondary)' }}>
          {typeof title === 'string' ? title : ''}
        </p>
        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 14, fontWeight: 600 }}>Seu nome</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Digite seu nome"
              style={{
                padding: '10px 14px',
                borderRadius: 8,
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 14, fontWeight: 600 }}>
              Mensagem para a loja
            </label>
            <textarea
              value={initialMessage}
              onChange={(e) => setInitialMessage(e.target.value)}
              placeholder="Ex: Olá, ainda está disponível? Qual a forma de pagamento?"
              rows={4}
              style={{
                padding: '10px 14px',
                borderRadius: 8,
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                resize: 'vertical',
              }}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            style={{
              marginTop: 4,
              padding: '10px 18px',
              borderRadius: 8,
              backgroundColor: 'var(--accent-blue)',
              color: '#ffffff',
              fontSize: 14,
              fontWeight: 600,
              opacity: saving ? 0.6 : 1,
              cursor: saving ? 'not-allowed' : 'pointer',
            }}
          >
            Iniciar conversa
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default StartConversationPage;


