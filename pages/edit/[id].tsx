'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../../lib/supabaseClient';
import Layout from '../../components/Layout';
import CreateListing from '../../components/CreateListing';
import ProtectedLayout from '../../components/ProtectedLayout';

export default function EditPage() {
  const router = useRouter();
  const { id } = router.query;
  const [listingData, setListingData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id && typeof id === 'string') {
      const fetchListing = async () => {
        const { data, error } = await supabase
          .from('listings')
          .select('*')
          .eq('id', id)
          .single();
        
        if (data) {
          setListingData(data);
        }
        setLoading(false);
      };
      
      fetchListing();
    }
  }, [id]);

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
