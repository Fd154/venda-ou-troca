'use client';

import React from 'react';
import { useRouter } from 'next/router';
import { 
  FaChartLine, 
  FaTags, 
  FaDownload, 
  FaChartPie, 
  FaStore, 
  FaHome,
  FaWhatsapp,
  FaPlus,
  FaImage
} from 'react-icons/fa';
// Nota: OLX icon não existe no react-icons, usando FaStore como alternativa
import styles from '../styles/Sidebar.module.css';
import { supabase } from '../lib/supabaseClient';

import { openExternalLink } from '../utils/windowManager';


interface MenuItem {
  id: string;
  path: string;
  label: string;
  icon: React.ReactElement;
  hasArrow?: boolean;
}

interface SidebarProps {
  isOpen?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen = true }) => {
  const router = useRouter();
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : (router.asPath || router.pathname || '/');
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [exploreTitle, setExploreTitle] = React.useState('Explorar o Marketplace');


  // Menu items for seller mode
  const menuItems: MenuItem[] = [
    { id: 'dashboard', path: '/', label: 'Painel do vendedor', icon: <FaChartLine size={18} /> },
    { id: 'listings', path: '/listings', label: 'Meus Anúncios', icon: <FaTags size={18} /> },
    { id: 'chat', path: '/chat', label: 'Conversar', icon: <FaWhatsapp size={18} /> },
    { id: 'import', path: '/import', label: 'Importar anúncios', icon: <FaDownload size={18} /> },
    { id: 'insights', path: '/insights', label: 'Insights', icon: <FaChartPie size={18} /> },
    { id: 'profile', path: '/profile', label: 'Perfil do Marketplace', icon: <FaStore size={18} /> },
    { id: 'explore', path: '/explore', label: exploreTitle, icon: <FaHome size={18} />, hasArrow: true },
    { id: 'image-link', path: '/image-link', label: 'Gerar link de imagem', icon: <FaImage size={18} /> },
  ];

  const clientPaths = ['/clientes'];
  const clientHost = (process.env.NEXT_PUBLIC_CLIENT_HOST || 'catalogo-canal-de-vendas.web.app').trim();
  const isClientDomain = typeof window !== 'undefined' ? (window.location.hostname.endsWith(clientHost)) : false;
  const isClientMode = clientPaths.some((p) => currentPath.startsWith(p)) || (isClientDomain && currentPath === '/explore');
  
  // Menu items for client mode
  const clientMenuItems: MenuItem[] = [
    { id: 'explore', path: '/catalogo', label: 'Catálogo', icon: <FaHome size={18} />, hasArrow: true },
    { id: 'chat', path: '/chat', label: 'Conversar', icon: <FaWhatsapp size={18} /> },
  ];

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    // Mapeia rotas de edição para a aba 'Meus Anúncios'
    if (path === '/listings' && currentPath.startsWith('/edit/')) return true;
    return currentPath.startsWith(path);
  };

  const handleNavigate = (item: any) => {
    if (item.externalUrl) {
      // Reutilizar a mesma janela para links externos
      openExternalLink(item.externalUrl);
    } else if (item.path) {
      // Navegação interna sempre na mesma aba
      router.push(item.path);
    }
  };

  const navItems = isClientMode ? clientMenuItems : menuItems;

  React.useEffect(() => {
    const fetchUnread = async () => {
      const { data } = await supabase.from('conversations').select('*');
      if (data) {
        let count = 0;
        data.forEach((c: any) => {
          const ts = c.last_timestamp;
          const sender = c.last_sender;
          const seenKey = `chat:lastSeen:${c.id}`;
          const seenTs = typeof window !== 'undefined' ? localStorage.getItem(seenKey) || '' : '';
          if (sender === 'client' && ts && ts !== seenTs) count++;
        });
        setUnreadCount(count);
      }
    };

    fetchUnread();

    const channel = supabase
      .channel('conversations-sidebar')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, fetchUnread)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  React.useEffect(() => {
    const fetchTitle = async () => {
      const { data } = await supabase.from('perfis').select('explore_title').limit(1).single();
      if (data && data.explore_title) {
        setExploreTitle(data.explore_title.trim());
      }
    };
    fetchTitle();
    // No realtime for title for now to keep it simple, or add if needed
  }, []);

  return (
    <div className={`${styles.sidebar} ${isOpen ? styles.open : styles.closed}`}>
      

      {/* Navigation Menu */}
      <div className={styles.menuItems}>
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`${styles.navItem} ${isActive(item.path) ? styles.active : ''}`}
            onClick={() => handleNavigate(item)}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            <span className={styles.navLabel}>{item.label}{item.id === 'chat' && unreadCount > 0 ? ` (${unreadCount})` : ''}</span>
            {item.hasArrow && <span className={styles.arrow}>→</span>}
          </button>
        ))}
      </div>

      {/* Footer removido */}
    </div>
  );
};

export default Sidebar;
