'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';
import Layout from '../components/Layout';

interface Conversation {
  id: string;
  listingId: string;
  listingTitle: string;
  customerName: string;
  status: string;
}

interface Message {
  id: string;
  text: string;
  sender: 'client' | 'store';
  timestamp: string;
}

const ChatPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!id || typeof id !== 'string') return;

    const fetchConversation = async () => {
      const { data } = await supabase
        .from('conversations')
        .select('*')
        .eq('id', id)
        .single();
      
      if (data) {
        setConversation({
          id: data.id,
          listingId: data.listing_id,
          listingTitle: data.listing_title,
          customerName: data.customer_name,
          status: data.status,
        });
      }
    };

    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', id)
        .order('timestamp', { ascending: true });
      
      if (data) {
        setMessages(data);
      }
    };

    fetchConversation();
    fetchMessages();

    const conversationChannel = supabase
      .channel(`public:conversations:${id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations', filter: `id=eq.${id}` }, (payload) => {
         const data = payload.new as any;
         if (data) {
            setConversation(prev => prev ? ({ ...prev, status: data.status }) : null);
         }
      })
      .subscribe();

    const messagesChannel = supabase
      .channel(`public:messages:${id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` }, (payload) => {
        const newMessage = payload.new as Message;
        setMessages(prev => [...prev, newMessage]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(conversationChannel);
      supabase.removeChannel(messagesChannel);
    };
  }, [id]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  useEffect(() => {
    if (!id || typeof id !== 'string') return;
    const seenKey = `chat:lastSeen:${id}`;
    const last = messages.length > 0 ? messages[messages.length - 1].timestamp : new Date().toISOString();
    try { localStorage.setItem(seenKey, last); } catch {}
  }, [id, messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || typeof id !== 'string' || !newMessage.trim()) return;

    setSending(true);
    const text = newMessage.trim();
    setNewMessage('');
    const timestamp = new Date().toISOString();

    try {
      await supabase.from('messages').insert({
        conversation_id: id,
        text,
        sender: 'store',
        timestamp,
      });

      await supabase.from('conversations').update({
        last_message: text,
        last_sender: 'store',
        last_timestamp: timestamp,
      }).eq('id', id);
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
    } finally {
      setSending(false);
    }
  };

  const handleCloseConversation = async () => {
    if (!id || typeof id !== 'string') return;
    setUpdatingStatus(true);
    try {
      const timestamp = new Date().toISOString();
      await supabase.from('conversations').update({
        status: 'closed',
        last_timestamp: timestamp,
      }).eq('id', id);
    } catch (error) {
      console.error('Erro ao encerrar conversa:', error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleReopenConversation = async () => {
    if (!id || typeof id !== 'string') return;
    setUpdatingStatus(true);
    try {
      const timestamp = new Date().toISOString();
      await supabase.from('conversations').update({
        status: 'open',
        last_timestamp: timestamp,
      }).eq('id', id);
    } catch (error) {
      console.error('Erro ao reabrir conversa:', error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (!id || typeof id !== 'string') {
    return (
      <Layout>
        <p style={{ padding: 24 }}>Nenhuma conversa selecionada.</p>
      </Layout>
    );
  }

  if (!conversation) {
    return (
      <Layout>
        <p style={{ padding: 24 }}>Carregando conversa...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div
        style={{
          maxWidth: 900,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          height: 'calc(100vh - 160px)',
        }}
      >
        <div
          style={{
            padding: 16,
            borderRadius: 12,
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-secondary)',
            marginBottom: 16,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>
                Conversa com {conversation.customerName || 'cliente'}
              </h1>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                Anúncio: {conversation.listingTitle}
              </p>
            </div>
            <span
              style={{
                padding: '4px 12px',
                borderRadius: 999,
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: 0.03,
                backgroundColor:
                  conversation.status === 'open'
                    ? 'rgba(0, 200, 83, 0.12)'
                    : 'rgba(158, 158, 158, 0.16)',
                color: conversation.status === 'open' ? '#00c853' : '#616161',
              }}
            >
              {conversation.status === 'open' ? 'Aberta' : 'Encerrada'}
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              {conversation.status === 'open' ? (
                <button
                  type="button"
                  onClick={handleCloseConversation}
                  disabled={updatingStatus}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 8,
                    backgroundColor: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-color)',
                    cursor: updatingStatus ? 'not-allowed' : 'pointer',
                  }}
                >
                  Encerrar
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleReopenConversation}
                  disabled={updatingStatus}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 8,
                    backgroundColor: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-color)',
                    cursor: updatingStatus ? 'not-allowed' : 'pointer',
                  }}
                >
                  Reabrir
                </button>
              )}
            </div>
          </div>
        </div>

        <div
          style={{
            flex: 1,
            borderRadius: 12,
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-secondary)',
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            overflowY: 'auto',
            marginBottom: 12,
          }}
        >
          {messages.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
              Nenhuma mensagem ainda. Envie a primeira mensagem para o cliente.
            </p>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                style={{
                  alignSelf:
                    message.sender === 'store' ? 'flex-end' : 'flex-start',
                  maxWidth: '70%',
                  padding: '8px 12px',
                  borderRadius: 12,
                  backgroundColor:
                    message.sender === 'store'
                      ? 'var(--accent-blue)'
                      : 'var(--bg-primary)',
                  color:
                    message.sender === 'store' ? '#ffffff' : 'var(--text-primary)',
                  fontSize: 14,
                  marginBottom: 4,
                }}
              >
                <div style={{ marginBottom: 4 }}>{message.text}</div>
                <div
                  style={{
                    fontSize: 11,
                    opacity: 0.8,
                    textAlign: 'right',
                  }}
                >
                  {new Date(message.timestamp).toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <form
          onSubmit={handleSend}
          style={{
            display: 'flex',
            gap: 8,
            alignItems: 'center',
          }}
        >
          <input
            type="text"
            placeholder="Digite sua mensagem..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: 999,
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: 14,
            }}
          />
          <button
            type="submit"
            disabled={sending || !newMessage.trim()}
            style={{
              padding: '10px 20px',
              borderRadius: 999,
              backgroundColor: 'var(--accent-blue)',
              color: '#ffffff',
              fontSize: 14,
              fontWeight: 600,
              opacity: sending || !newMessage.trim() ? 0.6 : 1,
              cursor:
                sending || !newMessage.trim() ? 'not-allowed' : 'pointer',
            }}
          >
            Enviar
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default ChatPage;


