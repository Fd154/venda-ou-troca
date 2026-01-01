'use client';

import React from 'react';
import { initSampleData } from '../utils/initSampleData';
import styles from '../styles/InitDataButton.module.css';

const InitDataButton: React.FC = () => {
  const handleInit = async () => {
    if (confirm('Isso irá adicionar dados de exemplo ao banco de dados. Continuar?')) {
      await initSampleData();
      alert('Dados de exemplo adicionados com sucesso!');
    }
  };

  return (
    <button className={styles.initBtn} onClick={handleInit}>
      🗂️ Inicializar dados de exemplo
    </button>
  );
};

export default InitDataButton;
