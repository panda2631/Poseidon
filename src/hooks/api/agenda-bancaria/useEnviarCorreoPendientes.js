'use client';

import { useState } from 'react';
import clienteAxios from '@/config/axios';

export default function useEnviarCorreoPendientes(fn) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function postData(data) {
    try {
      setLoading(true);
      const response = await clienteAxios.post('/correo/agendaTEF', data);

      if (response.status === 200 && fn) {
        await fn();
      }

      setLoading(false);
    } catch (err) {
      setError(err);
      setLoading(false);
    }
  }

  return { loading, postCorreo: (data) => postData(data), error };
}
