'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../../lib/supabaseClient';
import Layout from '../../components/Layout';
import CreateListing from '../../components/CreateListing';
import ProtectedLayout from '../../components/ProtectedLayout';
import { useAuth } from '../../components/AuthProvider';

export default function EditPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { id } = router.query;
  const [listingData, setListingData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    
    if (id && typeof id === 'string') {
      const fetchListing = async () => {
        const { data, error } = await supabase
          .from('listings')
          .select('*')
          .eq('id', id)
          .single();
        
        if (data) {
          // Verifica se o usuário é o dono do anúncio
          if (user && data.user_id !== user.id) {
            setAccessDenied(true);
          } else {
            setListingData(data);
          }
        }
        setLoading(false);
      };
      
      fetchListing();
    }
  }, [id, user, authLoading]);

  if (authLoading || loading) {
    return (
      <ProtectedLayout>
        <Layout>
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            Carregando...
          </div>
        </Layout>
      </ProtectedLayout>
    );
  }

  if (accessDenied) {
    return (
      <ProtectedLayout>
        <Layout>
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--accent-red)' }}>
            <h2>Acesso Negado</h2>
            <p>Você não tem permissão para editar este anúncio.</p>
          </div>
        </Layout>
      </ProtectedLayout>
    );
  }

  if (!listingData) {
    return (
      <ProtectedLayout>
        <Layout>
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            Classificado não encontrado.
          </div>
        </Layout>
      </ProtectedLayout>
    );
  }

  return (
    <ProtectedLayout>
      <Layout>
        <CreateListing listingId={id as string} initialData={listingData} />
      </Layout>
    </ProtectedLayout>
  );
}
