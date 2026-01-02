'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Layout from '../components/Layout';
import ProtectedLayout from '../components/ProtectedLayout';
import styles from '../styles/ProfilePage.module.css';
import { useAuth } from '../components/AuthProvider';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState({
    username: '',
    storeName: '',
    displayName: '', // New field for fallback
    description: '',
    contact: '',
    phone: '',
    whatsapp: '', // Número do WhatsApp
    address: '',
    photoUrl: '',
    facebookUrl: '',
    instagramUrl: '',
    whatsappUrl: '', // Link gerado ou manual
    catalogMessage: '',
    exploreTitle: 'Explorar o Marketplace',
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [host, setHost] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setHost(window.location.host);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        let query = supabase.from('perfis').select('*');

        // Se tiver usuário logado, tenta buscar o perfil dele
        if (user) {
          query = query.eq('id', user.id);
        } else {
          // Sem usuário, não carrega nada (ProtectedLayout vai redirecionar)
          setLoading(false);
          return;
        }

        const { data, error } = await query.maybeSingle();
        
        if (data) {
          setProfileData({
            username: data.username || '',
            storeName: data.nome_loja || '',
            displayName: data.display_name || '',
            description: data.description || '',
            contact: data.contact || '',
            phone: data.phone || '',
            whatsapp: data.whatsapp || '',
            address: data.address || '',
            photoUrl: data.photo_url || '',
            facebookUrl: data.facebook_url || '',
            instagramUrl: data.instagram_url || '',
            whatsappUrl: data.whatsapp_url || '',
            catalogMessage: data.catalog_message || '',
            exploreTitle: data.explore_title || 'Explorar o Marketplace',
          });
        }
      } catch (err) {
        console.error('Erro ao carregar perfil:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const handleSave = async () => {
    if (!profileData.username) {
      alert('O campo Username é obrigatório.');
      return;
    }

    try {
      // Gera URL do WhatsApp se tiver o número
      let finalWhatsappUrl = profileData.whatsappUrl;
      if (profileData.whatsapp) {
        const cleanNumber = profileData.whatsapp.replace(/\D/g, '');
        if (cleanNumber) {
          finalWhatsappUrl = `https://wa.me/55${cleanNumber}`;
        }
      }

      const updates: any = {
        username: profileData.username,
        nome_loja: profileData.storeName,
        display_name: profileData.displayName,
        description: profileData.description,
        contact: profileData.contact,
        phone: profileData.phone,
        whatsapp: profileData.whatsapp,
        address: profileData.address,
        photo_url: profileData.photoUrl,
        facebook_url: profileData.facebookUrl,
        instagram_url: profileData.instagramUrl,
        whatsapp_url: finalWhatsappUrl,
        catalog_message: profileData.catalogMessage,
        explore_title: profileData.exploreTitle,
        updated_at: new Date(),
      };

      if (user) {
        updates.id = user.id;
      }

      // Verifica se já existe um perfil para este usuário ou ID
      let existingId = null;
      if (user) {
        const { data } = await supabase.from('perfis').select('id').eq('id', user.id).maybeSingle();
        if (data) existingId = data.id;
      } else {
        // Fallback sem login
        const { data } = await supabase.from('perfis').select('id').limit(1).maybeSingle();
        if (data) existingId = data.id;
      }

      if (existingId) {
        const { error } = await supabase
          .from('perfis')
          .update(updates)
          .eq('id', existingId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('perfis')
          .insert(updates);
        if (error) throw error;
      }

      setProfileData(prev => ({ ...prev, whatsappUrl: finalWhatsappUrl || prev.whatsappUrl }));
      setEditing(false);
      alert('Perfil atualizado com sucesso!');
    } catch (error: any) {
      console.error('Erro ao salvar:', error);
      if (error.code === '23505' || error.message?.includes('duplicate key') || error.message?.includes('username')) {
        alert('Este username já está em uso. Por favor, escolha outro.');
      } else {
        alert('Falha ao atualizar perfil: ' + error.message);
      }
    }
  };

  return (
    <ProtectedLayout>
      <Layout>
        <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Perfil do Marketplace</h1>
          <button
            className={styles.editBtn}
            onClick={() => editing ? handleSave() : setEditing(true)}
          >
            {editing ? 'Salvar' : 'Editar'}
          </button>
        </div>

        <div className={styles.profileCard}>
          <div className={styles.avatarSection}>
            {profileData.photoUrl ? (
              <img
                src={profileData.photoUrl}
                alt="Foto da loja"
                className={styles.avatar}
              />
            ) : (
              <div className={styles.avatar}>🏪</div>
            )}
            <h2 className={styles.storeName}>{profileData.storeName}</h2>
            {profileData.username && (
              <div style={{ marginTop: 8, padding: '8px 12px', background: '#f3f4f6', borderRadius: 8, fontSize: 14 }}>
                <span style={{ color: '#666' }}>Seu link: </span>
                <a href={`http://${host}/${profileData.username}`} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-color)', fontWeight: 500, textDecoration: 'none' }}>
                  {host}/{profileData.username}
                </a>
              </div>
            )}
            <div className={styles.rating}>
              <span className={styles.stars}>⭐⭐⭐⭐⭐</span>
              <span className={styles.ratingText}>5.0 (16 avaliações)</span>
            </div>
          </div>

          <div className={styles.infoSection}>
            <div className={styles.infoGroup}>
              <label className={styles.label}>Foto da loja (URL)</label>
              {editing ? (
                <input
                  type="url"
                  value={profileData.photoUrl}
                  onChange={(e) => setProfileData({ ...profileData, photoUrl: e.target.value })}
                  className={styles.input}
                  placeholder="https://..."
                />
              ) : (
                <p className={styles.value}>{profileData.photoUrl || 'Sem foto'}</p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>Nome da loja</label>
              {editing ? (
                <input
                  type="text"
                  value={profileData.storeName}
                  onChange={(e) => setProfileData({ ...profileData, storeName: e.target.value })}
                  className={styles.input}
                  placeholder="Ex: Loja do Fernando"
                />
              ) : (
                <p className={styles.value}>{profileData.storeName}</p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>Nome de Exibição (Opcional - usado se Nome da Loja estiver vazio)</label>
              {editing ? (
                <input
                  type="text"
                  value={profileData.displayName}
                  onChange={(e) => setProfileData({ ...profileData, displayName: e.target.value })}
                  className={styles.input}
                  placeholder="Ex: Fernando Santos"
                />
              ) : (
                <p className={styles.value}>{profileData.displayName}</p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>Username (URL)</label>
              {editing ? (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <input
                    type="text"
                    value={profileData.username}
                    onChange={(e) => setProfileData({ ...profileData, username: e.target.value.replace(/\s+/g, '').toLowerCase() })}
                    className={styles.input}
                    placeholder="nomedasualoja"
                  />
                  <small style={{ color: '#666', marginTop: 4 }}>
                    Identificador único para o link do seu catálogo.
                  </small>
                </div>
              ) : (
                <p className={styles.value}>{profileData.username || 'Não definido'}</p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>Bio / Descrição da Loja</label>
              {editing ? (
                <textarea
                  value={profileData.description}
                  onChange={(e) => setProfileData({ ...profileData, description: e.target.value })}
                  className={styles.textarea}
                  placeholder="Descreva o que você vende..."
                />
              ) : (
                <p className={styles.value}>{profileData.description}</p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>Recado do catálogo</label>
              {editing ? (
                <textarea
                  value={profileData.catalogMessage}
                  onChange={(e) => setProfileData({ ...profileData, catalogMessage: e.target.value })}
                  className={styles.textarea}
                  rows={3}
                  placeholder="Ex: Promoções da semana: frete grátis!"
                />
              ) : (
                <p className={styles.value}>{profileData.catalogMessage || 'Sem recado'}</p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>Título da página Explorar</label>
              {editing ? (
                <input
                  type="text"
                  value={profileData.exploreTitle}
                  onChange={(e) => setProfileData({ ...profileData, exploreTitle: e.target.value })}
                  className={styles.input}
                />
              ) : (
                <p className={styles.value}>{profileData.exploreTitle}</p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>Email de contato</label>
              {editing ? (
                <input
                  type="email"
                  value={profileData.contact}
                  onChange={(e) => setProfileData({ ...profileData, contact: e.target.value })}
                  className={styles.input}
                />
              ) : (
                <p className={styles.value}>{profileData.contact}</p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>Telefone</label>
              {editing ? (
                <input
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  className={styles.input}
                />
              ) : (
                <p className={styles.value}>{profileData.phone}</p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>WhatsApp (Número)</label>
              {editing ? (
                <input
                  type="tel"
                  value={profileData.whatsapp}
                  onChange={(e) => setProfileData({ ...profileData, whatsapp: e.target.value })}
                  className={styles.input}
                  placeholder="(11) 99999-9999"
                />
              ) : (
                <p className={styles.value}>{profileData.whatsapp || 'Não informado'}</p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>Localização</label>
              {editing ? (
                <input
                  type="text"
                  value={profileData.address}
                  onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                  className={styles.input}
                />
              ) : (
                <p className={styles.value}>{profileData.address}</p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>Facebook</label>
              {editing ? (
                <input
                  type="url"
                  value={profileData.facebookUrl}
                  onChange={(e) => setProfileData({ ...profileData, facebookUrl: e.target.value })}
                  className={styles.input}
                  placeholder="https://www.facebook.com/sualoja"
                />
              ) : (
                <p className={styles.value}>
                  {profileData.facebookUrl ? (
                    <a href={profileData.facebookUrl} target="_blank" rel="noreferrer" className={styles.link}>Abrir Facebook</a>
                  ) : 'Adicionar link'}
                </p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>Instagram</label>
              {editing ? (
                <input
                  type="url"
                  value={profileData.instagramUrl}
                  onChange={(e) => setProfileData({ ...profileData, instagramUrl: e.target.value })}
                  className={styles.input}
                  placeholder="https://www.instagram.com/sualoja"
                />
              ) : (
                <p className={styles.value}>
                  {profileData.instagramUrl ? (
                    <a href={profileData.instagramUrl} target="_blank" rel="noreferrer" className={styles.link}>Abrir Instagram</a>
                  ) : 'Adicionar link'}
                </p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>WhatsApp</label>
              {editing ? (
                <input
                  type="url"
                  value={profileData.whatsappUrl}
                  onChange={(e) => setProfileData({ ...profileData, whatsappUrl: e.target.value })}
                  className={styles.input}
                  placeholder="https://wa.me/5599999999999"
                />
              ) : (
                <p className={styles.value}>
                  {profileData.whatsappUrl ? (
                    <a href={profileData.whatsappUrl} target="_blank" rel="noreferrer" className={styles.link}>Abrir WhatsApp</a>
                  ) : 'Adicionar link'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
    </ProtectedLayout>
  );
};

export default ProfilePage;
