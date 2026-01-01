import type { AppProps } from 'next/app';
import '../styles/globals.css';
import { AuthProvider } from '../components/AuthProvider';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const host = window.location.hostname;
    const clientHost = (process.env.NEXT_PUBLIC_CLIENT_HOST || 'catalogo-canal-de-vendas.web.app').trim();
    const isClientDomain = clientHost ? (host === clientHost || host.endsWith(clientHost)) : false;
    const path = window.location.pathname;
    if (isClientDomain) {
      const redirectPaths = ['/explore', '/clientes', '/clientes/explore'];
      if (redirectPaths.includes(path)) {
        router.replace('/catalogo');
      }
    }
  }, [router]);

  return (
    <AuthProvider>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      </Head>
      <Component {...pageProps} />
    </AuthProvider>
  );
}
