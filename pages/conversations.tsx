'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/router';

const ConversationsPage = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace('/chat');
  }, [router]);

  return null;
};

export default ConversationsPage;
