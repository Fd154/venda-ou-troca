'use client';

import React from 'react';
import { useRouter } from 'next/router';
import { 
  FaWhatsapp, 
  FaFacebook, 
  FaInstagram, 
  FaTelegram, 
  FaChartLine, 
  FaTags, 
  FaDownload, 
  FaChartPie, 
  FaStore, 
  FaHome,
  FaCommentDots,
  FaPlus
} from 'react-icons/fa';
// Nota: OLX icon não existe no react-icons, usando FaStore como alternativa
import styles from '../styles/Sidebar.module.css';

import { openExternalLink } from '../utils/windowManager';

interface SocialLink {
  id: string;
  externalUrl: string;
  label: string;
  icon: React.ReactElement;
  shortLabel: string;
}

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
  const currentPath = router.pathname;


  // Menu items for seller mode
  const menuItems: MenuItem[] = [
    { id: 'dashboard', path: '/', label: 'Painel do vendedor', icon: <FaChartLine size={18} /> },
    { id: 'listings', path: '/listings', label: 'Seus classificados', icon: <FaTags size={18} /> },
    { id: 'import', path: '/import', label: 'Importar anúncios', icon: <FaDownload size={18} /> },
    { id: 'insights', path: '/insights', label: 'Insights', icon: <FaChartPie size={18} /> },
    { id: 'profile', path: '/profile', label: 'Perfil do Marketplace', icon: <FaStore size={18} /> },
    { id: 'explore', path: '/explore', label: 'Explorar o Marketplace', icon: <FaHome size={18} />, hasArrow: true },
  ];

  // Social links for quick access
  const socialLinks: SocialLink[] = [
    { id: 'wa', externalUrl: 'https://wa.me/message/M6FMPOYNR652C1', label: 'WhatsApp', icon: <FaWhatsapp size={24} />, shortLabel: 'WA' },
    { id: 'ig', externalUrl: 'https://www.instagram.com/', label: 'Instagram', icon: <FaInstagram size={24} />, shortLabel: 'IG' },
    { id: 'fb', externalUrl: 'https://www.facebook.com/', label: 'Facebook', icon: <FaFacebook size={24} />, shortLabel: 'FB' },
    { id: 'olx', externalUrl: 'https://www.olx.com.br/', label: 'OLX', icon: <FaStore size={24} />, shortLabel: 'OLX' },
    { id: 'tg', externalUrl: 'https://web.telegram.org/', label: 'Telegram', icon: <FaTelegram size={24} />, shortLabel: 'TG' },
  ];

  const clientPaths = ['/explore', '/start-conversation', '/chat', '/clientes'];
  const isClientMode = clientPaths.some((p) => currentPath.startsWith(p));
  
  // Menu items for client mode
  const clientMenuItems: MenuItem[] = [
    { id: 'explore', path: '/explore', label: 'Catálogo', icon: <FaHome size={18} />, hasArrow: true },
    { id: 'chat', path: '/chat', label: 'Chat', icon: <FaCommentDots size={18} /> },
  ];

  const isActive = (path: string) => {
    return currentPath === path;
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

  // Combine social links and menu items based on mode
  const quickLinks: SocialLink[] = isClientMode 
    ? [...socialLinks].filter((item): item is SocialLink => 'externalUrl' in item)
    : [...socialLinks].filter((item): item is SocialLink => 'externalUrl' in item);

  const navItems = isClientMode ? clientMenuItems : menuItems;

  return (
    <div className={`${styles.sidebar} ${isOpen ? styles.open : styles.closed}`}>
      {/* Quick Links Section */}
      <div className={styles.quickLinks}>
        {quickLinks.map((link) => (
          <button
            key={link.id}
            className={styles.quickLinkBtn}
            onClick={() => {
              // Reutilizar a mesma janela para links externos
              openExternalLink(link.externalUrl);
            }}
            aria-label={link.label}
            title={link.label}
            type="button"
          >
            <span className={styles.socialIcon}>{link.icon}</span>
            <span className={styles.socialLabel}>{link.shortLabel}</span>
          </button>
        ))}
      </div>

      {/* Navigation Menu */}
      <div className={styles.menuItems}>
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`${styles.navItem} ${isActive(item.path) ? styles.active : ''}`}
            onClick={() => handleNavigate(item)}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            <span className={styles.navLabel}>{item.label}</span>
            {item.hasArrow && <span className={styles.arrow}>→</span>}
          </button>
        ))}
      </div>

      {/* Footer */}
      <div className={styles.footer}>
        <button
          onClick={() => openExternalLink('https://www.facebook.com')}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent-blue)',
            textDecoration: 'none',
            cursor: 'pointer',
            fontSize: '12px',
            fontFamily: 'inherit',
            padding: 0,
          }}
        >
          https://www.facebook.com
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
