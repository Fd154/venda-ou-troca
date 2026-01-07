'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';
import Layout from '../components/Layout';
import { useAuth } from '../components/AuthProvider';
import styles from '../styles/ChatPage.module.css';

interface Conversation {
  id: string;
  listingId: string;
  listingTitle: string;
  customerName: string;
  status: string;
  lastMessage?: string;
  lastSender?: string;
  lastTimestamp?: string;
  listingImage?: string; // Fetched separately
  listingPrice?: string; // Fetched separately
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
  const { user } = useAuth();
  
  // Sidebar state
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(false);

  // Active Chat state
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // 1. Fetch Sidebar Conversations (Only if user is logged in)
  useEffect(() => {
    const fetchSidebarConversations = async () => {
      if (!user) return;
      setLoadingConversations(true);

      // Get user's listings to find conversations about them (Seller View)
      const { data: listings } = await supabase
        .from('listings')
        .select('id, imagem_url, image')
        .eq('user_id', user.id);

      if (!listings || listings.length === 0) {
        setConversations([]);
        setLoadingConversations(false);
        return;
      }

      const listingMap = new Map();
      listings.forEach(l => listingMap.set(l.id, l.imagem_url || l.image));
      const listingIds = listings.map(l => l.id);

      const { data: convData } = await supabase
        .from('conversations')
        .select('*')
        .in('listing_id', listingIds)
        .order('last_timestamp', { ascending: false });

      if (convData) {
        const formatted: Conversation[] = convData.map((item: any) => ({
          id: item.id,
          listingId: item.listing_id,
          listingTitle: item.listing_title,
          customerName: item.customer_name,
          status: item.status,
          lastMessage: item.last_message,
          lastSender: item.last_sender,
          lastTimestamp: item.last_timestamp,
          listingImage: listingMap.get(item.listing_id)
        }));
        setConversations(formatted);
      }
      setLoadingConversations(false);
    };

    fetchSidebarConversations();

    // Subscribe to all conversations changes (simple refresh)
    const channel = supabase
      .channel('public:conversations:sidebar')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, () => {
        if (user) fetchSidebarConversations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // 2. Fetch Active Conversation & Messages
  useEffect(() => {
    if (!id || typeof id !== 'string') {
      setActiveConversation(null);
      setMessages([]);
      return;
    }

    const fetchActiveChat = async () => {
      setLoadingChat(true);
      
      // Fetch Conversation Details
      const { data: convData } = await supabase
        .from('conversations')
        .select('*')
        .eq('id', id)
        .single();

      if (convData) {
        // Fetch Listing Details for Header
        const { data: listingData } = await supabase
          .from('listings')
          .select('imagem_url, image, preco, price')
          .eq('id', convData.listing_id)
          .single();

        setActiveConversation({
          id: convData.id,
          listingId: convData.listing_id,
          listingTitle: convData.listing_title,
          customerName: convData.customer_name,
          status: convData.status,
          listingImage: listingData?.imagem_url || listingData?.image,
          listingPrice: listingData?.preco || listingData?.price
        });
      }

      // Fetch Messages
      const { data: msgData } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', id)
        .order('timestamp', { ascending: true });

      if (msgData) {
        setMessages(msgData);
      }
      setLoadingChat(false);
    };

    fetchActiveChat();

    // Subscribe to messages for this chat
    const msgChannel = supabase
      .channel(`public:messages:${id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` }, (payload) => {
        const newMsg = payload.new as Message;
        setMessages(prev => [...prev, newMsg]);
      })
      .subscribe();

    // Subscribe to status changes
    const convChannel = supabase
      .channel(`public:conversations:${id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'conversations', filter: `id=eq.${id}` }, (payload) => {
        const updated = payload.new as any;
        setActiveConversation(prev => prev ? ({ ...prev, status: updated.status }) : null);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(msgChannel);
      supabase.removeChannel(convChannel);
    };
  }, [id]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || typeof id !== 'string' || !newMessage.trim()) return;

    setSending(true);
    const text = newMessage.trim();
    setNewMessage('');
    const timestamp = new Date().toISOString();
    const sender = user ? 'store' : 'client'; // If logged in, assume store. Ideally check ownership.

    try {
      await supabase.from('messages').insert({
        conversation_id: id,
        text,
        sender: 'store', // Assuming this interface is mostly for the store owner based on conversations.tsx logic
        timestamp,
      });

      await supabase.from('conversations').update({
        last_message: text,
        last_sender: 'store',
        last_timestamp: timestamp,
      }).eq('id', id);
    } catch (error) {
      console.error('Erro ao enviar:', error);
    } finally {
      setSending(false);
    }
  };

  const handleCloseReopen = async (newStatus: 'open' | 'closed') => {
    if (!id || typeof id !== 'string') return;
    setUpdatingStatus(true);
    try {
      await supabase.from('conversations').update({
        status: newStatus,
        last_timestamp: new Date().toISOString(),
      }).eq('id', id);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  };

  return (
    <Layout>
      <div className={`${styles.container} ${id ? styles.activeChat : ''}`}>
        {/* Sidebar - Only show if user has conversations (Seller) */}
        {user && (
          <div className={styles.sidebar}>
            <div className={styles.sidebarHeader}>
              Minhas Conversas
            </div>
            <div className={styles.conversationList}>
              {loadingConversations ? (
                <div style={{ padding: 20, textAlign: 'center', color: '#888' }}>Carregando...</div>
              ) : conversations.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: '#888' }}>Nenhuma conversa iniciada.</div>
              ) : (
                conversations.map(conv => (
                  <div 
                    key={conv.id} 
                    className={`${styles.conversationItem} ${conv.id === id ? styles.active : ''}`}
                    onClick={() => router.push(`/chat?id=${conv.id}`)}
                  >
                    <div className={styles.avatar}>
                      {conv.listingImage ? (
                        <img 
                          src={conv.listingImage} 
                          alt="Avatar" 
                          style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} 
                        />
                      ) : (
                        conv.customerName.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className={styles.conversationInfo}>
                      <div className={styles.customerName}>
                        <span>{conv.customerName}</span>
                        <span className={styles.timestamp}>{formatDate(conv.lastTimestamp)}</span>
                      </div>
                      <div className={styles.listingTitle}>{conv.listingTitle}</div>
                      <div className={styles.lastMessage}>
                        {conv.lastSender === 'store' ? 'Você: ' : ''}{conv.lastMessage}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Chat Area */}
        {activeConversation ? (
          <div className={styles.chatArea}>
            {/* Header */}
            <div className={styles.chatHeader}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <button className={styles.backButton} onClick={() => router.push('/chat')}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 12H5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                <div className={styles.productInfo}>
                  {activeConversation.listingImage && (
                    <img src={activeConversation.listingImage} className={styles.productImage} alt="Produto" />
                  )}
                  <div className={styles.productDetails}>
                    <span className={styles.productTitle}>{activeConversation.listingTitle}</span>
                    <span className={styles.productPrice}>{activeConversation.listingPrice}</span>
                  </div>
                </div>
              </div>
              
              <div className={styles.headerActions}>
                 <button 
                   className={styles.actionButton}
                   onClick={() => router.push(`/listing/${activeConversation.listingId}`)}
                 >
                   Ver anúncio
                 </button>
                 {activeConversation.status === 'open' ? (
                   <button 
                     className={styles.actionButton} 
                     onClick={() => handleCloseReopen('closed')}
                     disabled={updatingStatus}
                   >
                     Encerrar
                   </button>
                 ) : (
                   <button 
                     className={styles.actionButton}
                     onClick={() => handleCloseReopen('open')}
                     disabled={updatingStatus}
                   >
                     Reabrir
                   </button>
                 )}
              </div>
            </div>

            {/* Messages */}
            <div className={styles.messagesContainer}>
              {messages.map(msg => (
                <div 
                  key={msg.id} 
                  className={`${styles.messageBubble} ${msg.sender === 'store' ? styles.messageSent : styles.messageReceived}`}
                >
                  {msg.text}
                  <div className={styles.messageTime}>{formatTime(msg.timestamp)}</div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form className={styles.inputArea} onSubmit={handleSend}>
              <input 
                type="text" 
                className={styles.inputField} 
                placeholder="Digite sua mensagem..." 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <button 
                type="submit" 
                className={styles.sendButton}
                disabled={!newMessage.trim() || sending}
              >
                {/* Send Icon (SVG) */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </form>
          </div>
        ) : (
          <div className={styles.emptyState}>
            {user ? (
               <>
                 <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ marginBottom: 16 }}>
                   <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                 </svg>
                 <h2>Selecione uma conversa</h2>
                 <p>Escolha um cliente na lista ao lado para iniciar o atendimento.</p>
               </>
            ) : (
              <p>Faça login para ver suas conversas ou inicie uma nova conversa a partir de um anúncio.</p>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ChatPage;
