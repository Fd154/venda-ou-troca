// Gerenciador global de janela externa
let externalWindow: Window | null = null;
const WINDOW_NAME = 'marketplace_external';

export const openExternalLink = (url: string) => {
  try {
    // Tentar obter/reativar a janela nomeada SEM navegar inicialmente
    // Se já temos referência e está aberta, usa ela; senão, tenta buscar por nome
    let target = externalWindow && !externalWindow.closed
      ? externalWindow
      : window.open('', WINDOW_NAME);

    // Se conseguimos uma janela/tabela alvo, navegar e focar
    if (target) {
      try {
        target.location.href = url;
      } catch {
        // Alguns navegadores podem bloquear set de location; usar open com nome como fallback
        target = window.open(url, WINDOW_NAME);
      }
      externalWindow = target;
      try { target.focus(); } catch {}
      return;
    }
  } catch {
    // Ignorar e seguir para fallback
  }

  // Fallback definitivo: abre (ou reutiliza) pela API padrão com nome
  externalWindow = window.open(url, WINDOW_NAME);
  if (externalWindow) {
    try { externalWindow.focus(); } catch {}
  }
};

