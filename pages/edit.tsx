'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';
import Layout from '../components/Layout';
import ProtectedLayout from '../components/ProtectedLayout';
import CreateListing from '../components/CreateListing';
import { useAuth } from '../components/AuthProvider';

export default function EditPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [listingData, setListingData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id && typeof id === 'string' && user) {
      const fetchListing = async () => {
        const { data, error } = await supabase
          .from('listings')
          .select('*')
          .eq('id', id)
          .eq('user_id', user.id) // Ensure ownership
          .single();
        
        if (data) {
          setListingData(data);
        }
        setLoading(false);
      };
      
      fetchListing();
    } else {
      setLoading(false);
    }
  }, [id, user]);

  if (loading) {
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

  if (!listingData || !id) {
    return (
      <ProtectedLayout>
        <Layout>
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            Classificado não encontrado ou você não tem permissão para editá-lo.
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
