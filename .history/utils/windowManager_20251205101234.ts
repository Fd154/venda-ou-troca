// Gerenciador global de janela externa
let externalWindow: Window | null = null;
const WINDOW_NAME = 'marketplace_external';

export const openExternalLink = (url: string) => {
  const viewerUrl = `/external?url=${encodeURIComponent(url)}`;
  try {
    let w = window.open('', WINDOW_NAME);
    if (!w || w.closed) {
      w = window.open(viewerUrl, WINDOW_NAME);
    } else {
      try { w.location.href = viewerUrl; } catch { w = window.open(viewerUrl, WINDOW_NAME); }
    }
    if (w) {
      externalWindow = w;
      try { w.focus(); } catch {}
    }
  } catch {
    const w = window.open(viewerUrl, WINDOW_NAME);
    if (w) {
      externalWindow = w;
      try { w.focus(); } catch {}
    }
  }
};
