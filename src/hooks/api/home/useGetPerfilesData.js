'use client';

import { useEffect, useState } from 'react';

import clienteAxios from '@/config/axios';

export default function useGetPerfilesData() {
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);

  async function fetchData() {
    try {
      const response = await clienteAxios.get('/perfiles');
      setData(response.data);
    } catch (err) {
      setError(err);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  return { data, error };
}
