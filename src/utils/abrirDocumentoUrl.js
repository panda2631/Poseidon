import { storageDocumentUrl } from '@/config/axios';

export function abrirDocumentoUrl(url) {
  if (!url) return;

  if (/^https?:\/\//.test(url) && !url.includes('/o/')) {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }

  const nameUrl = url.split('/o/').pop().split('?').shift();
  window.open(storageDocumentUrl(nameUrl), '_blank', 'noopener,noreferrer');
}
