'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';
import Layout from '../components/Layout';
import ProtectedLayout from '../components/ProtectedLayout';
import { useAuth } from '../components/AuthProvider';

interface Conversation {
  id: string;
  listingId: string;
  listingTitle: string;
  customerName: string;
  status: string;
  lastMessage?: string;
  lastSender?: string;
  lastTimestamp?: string;
}

const ConversationsPage: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    const fetchConversations = async () => {
      if (!user) return;

      // 1. Get user's listings
      const { data: listings, error: listingError } = await supabase
        .from('listings')
        .select('id')
        .eq('user_id', user.id);

      if (listingError || !listings || listings.length === 0) {
        setConversations([]);
        return;
      }

      const listingIds = listings.map(l => l.id);

      // 2. Get conversations for these listings
      const { data, error } = await supabase
        .from('conversations')
        .select('*')
        .in('listing_id', listingIds)
        .order('last_timestamp', { ascending: false });

      if (data) {
        const conversationsArray: Conversation[] = data.map((item: any) => ({
          id: item.id,
          listingId: item.listing_id,
          listingTitle: item.listing_title,
          customerName: item.customer_name,
          status: item.status,
          lastMessage: item.last_message,
          lastSender: item.last_sender,
          lastTimestamp: item.last_timestamp,
        }));
        setConversations(conversationsArray);
      }
    };

    if (user) {
      fetchConversations();
    }

    const channel = supabase
      .channel('public:conversations')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, (payload) => {
         // Ideally filter by listing_id, but simple refresh is okay for now
         if (user) fetchConversations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <ProtectedLayout>
      <Layout>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>
            Conversas com clientes
          </h1>
          {conversations.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>
              Nenhuma conversa ainda. Quando um cliente mandar mensagem a partir de um anúncio,
              ela aparecerá aqui.
            </p>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              {conversations.map((conversation) => (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => router.push(`/chat?id=${conversation.id}`)}
                  style={{
                    textAlign: 'left',
                    padding: 16,
                    borderRadius: 12,
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-secondary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    cursor: 'pointer',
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
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {conversation.customerName || 'Cliente'}
                    </div>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: 999,
                        fontSize: 12,
                        textTransform: 'uppercase',
                        letterSpacing: 0.03,
                        backgroundColor:
                          conversation.status === 'open'
                            ? 'rgba(0, 200, 83, 0.12)'
                            : 'rgba(158, 158, 158, 0.16)',
                        color:
                          conversation.status === 'open'
                            ? '#00c853'
                            : '#616161',
                      }}
                    >
                      {conversation.status === 'open' ? 'Aberta' : 'Encerrada'}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Anúncio: {conversation.listingTitle}
                  </div>
                  {conversation.lastMessage && (
                    <div
                      style={{
                        fontSize: 14,
                        color: 'var(--text-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {conversation.lastSender === 'client' ? 'Cliente: ' : 'Loja: '}
                      {conversation.lastMessage}
                    </div>
                  )}
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-secondary)',
                      marginTop: 4,
                    }}
                  >
                    {formatDateTime(conversation.lastTimestamp)}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </Layout>
    </ProtectedLayout>
  );
};

export default ConversationsPage;
