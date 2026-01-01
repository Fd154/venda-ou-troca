'use client';

import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import styles from '../styles/ProfilePage.module.css';
import { ref, get, set } from 'firebase/database';
import { database } from '../firebase/config';

const ProfilePage: React.FC = () => {
  const [profileData, setProfileData] = useState({
    storeName: 'Minha Loja',
    description: 'Descrição da sua loja no Marketplace',
    contact: 'contato@exemplo.com',
    phone: '(11) 99999-9999',
    address: 'São Paulo, SP',
    photoUrl: '',
    facebookUrl: '',
    instagramUrl: '',
    whatsappUrl: '',
    catalogMessage: '',
    exploreTitle: 'Explorar o Marketplace',
  });

  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const profileRef = ref(database, 'profile');
        const snap = await get(profileRef);
        const data = snap.val();
        if (data) {
          setProfileData((prev) => ({
            ...prev,
            ...data,
          }));
        }
      } catch {}
    };
    load();
  }, []);

  const handleSave = async () => {
    try {
      const profileRef = ref(database, 'profile');
      await set(profileRef, profileData);
      setEditing(false);
      alert('Perfil atualizado com sucesso!');
    } catch {
      alert('Falha ao atualizar perfil');
    }
  };

  return (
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
                />
              ) : (
                <p className={styles.value}>{profileData.storeName}</p>
              )}
            </div>

            <div className={styles.infoGroup}>
              <label className={styles.label}>Descrição</label>
              {editing ? (
                <textarea
                  value={profileData.description}
                  onChange={(e) => setProfileData({ ...profileData, description: e.target.value })}
                  className={styles.textarea}
                  rows={4}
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
  );
};

export default ProfilePage;
