// Gerenciador global de janela externa
let externalWindow: Window | null = null;
let externalAnchor: HTMLAnchorElement | null = null;
const WINDOW_NAME = 'marketplace_external';

const getNamedAnchor = (): HTMLAnchorElement => {
  if (!externalAnchor) {
    externalAnchor = document.createElement('a');
    externalAnchor.target = WINDOW_NAME;
    externalAnchor.rel = 'noopener noreferrer';
    externalAnchor.style.display = 'none';
    document.body.appendChild(externalAnchor);
  }
  return externalAnchor;
};

export const openExternalLink = (url: string) => {
  try {
    const a = getNamedAnchor();
    a.href = url;
    a.click();
    // Tentar focar a janela nomeada depois de navegar
    const w = window.open('', WINDOW_NAME);
    if (w) {
      externalWindow = w;
      try { w.focus(); } catch {}
    }
  } catch {
    // Fallback: ainda tentar abrir nomeado
    const w = window.open(url, WINDOW_NAME);
    if (w) {
      externalWindow = w;
      try { w.focus(); } catch {}
    }
  }
};

