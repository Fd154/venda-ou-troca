import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const host = url.hostname;
  const clientHost = (process.env.NEXT_PUBLIC_CLIENT_HOST || 'catalogo-canal-de-vendas.web.app').trim();
  const isClientDomain = clientHost ? (host === clientHost || host.endsWith(clientHost)) : false;
  const path = url.pathname;
  if (isClientDomain && path !== '/clientes/explore') {
    url.pathname = '/clientes/explore';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [],
};
