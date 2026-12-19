'use client';

import { useEffect, useState } from 'react';

import clienteAxiosCloud from '@/config/axiosCloud';

export default function useGetUsuarios() {
  const [data, setData] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function fetchData() {
    setLoading(true);

    try {
      const res = await clienteAxiosCloud.get('/usuarios');

      if (res.status === 200) {
        const usuarios = [...res.data].map((user) => ({
          ...user,
          fullName: `${user.nombres} ${user.apellidos}`
        }));
        setData(usuarios);
        setError(false);
      } else {
        setError(true);
      }
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  return { data, fetchData, loading, error };
}
