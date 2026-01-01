import React from 'react';
import Layout from '../components/Layout';
import CreateListing from '../components/CreateListing';
import ProtectedLayout from '../components/ProtectedLayout';

export default function CreatePage() {
  return (
    <ProtectedLayout>
      <Layout>
        <CreateListing />
      </Layout>
    </ProtectedLayout>
  );
}
