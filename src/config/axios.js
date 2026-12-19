import axios from 'axios';
import tenant from '@/tenants';

// ----------------------------------------------------------------------

const clienteAxios = axios.create({
  baseURL: '/api/backend'
});

export default clienteAxios;

export const cloudEndpoint = (path = '') => {
  const normalizedPath = String(path).startsWith('/') ? path : `/${path}`;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}/api/cloud${normalizedPath}`;
};

export const storageDocumentUrl = (path = '') =>
  `${tenant.storage.documentsBaseUrl}/${String(path).replace(/^\/+/, '')}`;

export const appUrl = (path = '') => `${process.env.NEXT_PUBLIC_APP_URL || ''}${path}`;
