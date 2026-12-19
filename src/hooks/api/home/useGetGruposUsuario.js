'use client';

import { useEffect, useState } from 'react';
import clienteAxiosCloud from '@/config/axiosCloud';

export default function useGetGruposUsuario() {
  const [data, setData] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [isLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetchData() {
    try {
      setIsFetching(true);

      const response = await clienteAxiosCloud.post('/grupos_usuarios/search_by', {
        vigencia: true
      });

      if (response.status === 200 && response.data.data.length > 0) {
        setData(
          response.data.data.map((item) => ({
            id: item._id,
            label: item.nombre
          }))
        );
      } else {
        setData([]);
      }
    } catch (e) {
      setError(e);
    } finally {
      setIsFetching(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  return { data, isFetching, isLoading, error, fetchData };
}
