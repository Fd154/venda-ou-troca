import { supabase } from '../lib/supabaseClient';

export const initSampleData = async () => {
  const sampleListings = [
    {
      title: 'Tocha Mig Handytorch 360 3 Metros Esab',
      price: '380',
      image: 'https://via.placeholder.com/300x300?text=Tocha+Mig',
      description: 'Tocha Mig profissional com cabo de 3 metros. Ideal para soldagem MIG/MAG. Em excelente estado de conservação.',
      status: 'active',
      clicks: 8,
    },
    {
      title: 'Forno Eletrico Bancada Nardelli Smart 60 litros',
      price: '450',
      image: 'https://via.placeholder.com/300x300?text=Forno+Eletrico',
      description: 'Forno elétrico de bancada com capacidade de 60 litros. Controle de temperatura digital. Perfeito para uso doméstico ou comercial.',
      status: 'active',
      clicks: 6,
    },
    {
      title: 'Máquina de Solda Inversora Bantam 3.2 Esab Bivolt',
      price: '460',
      image: 'https://via.placeholder.com/300x300?text=Maquina+Solda',
      description: 'Máquina de solda inversora profissional Esab Bantam 3.2. Bivolt (110V/220V). Ideal para soldagem de aço inox e alumínio.',
      status: 'active',
      clicks: 4,
    },
  ];

  try {
    const { error } = await supabase.from('listings').insert(sampleListings);
    if (error) throw error;
    console.log('Dados de exemplo inicializados com sucesso!');
  } catch (error) {
    console.error('Erro ao inicializar dados:', error);
  }
};
