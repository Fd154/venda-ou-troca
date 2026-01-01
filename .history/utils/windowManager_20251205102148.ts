// Gerenciador global de janela externa
let externalWindow: Window | null = null;
let externalAnchor: HTMLAnchorElement | null = null;
const WINDOW_NAME = 'marketplace_external';

const getAnchor = (): HTMLAnchorElement => {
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
  const viewerUrl = `/external?url=${encodeURIComponent(url)}`;
  const a = getAnchor();
  a.href = viewerUrl;
  a.click();
  let w: Window | null = null;
  try { w = window.open('', WINDOW_NAME); } catch {}
  if (!w || w.closed) {
    try { w = window.open(viewerUrl, WINDOW_NAME, ''); } catch {}
  }
  if (w) {
    externalWindow = w;
    try { w.focus(); } catch {}
  }
};
