'use client';

import { useState, useEffect } from 'react';
import clienteAxios from '../../../config/axios';

export default function useGetAforo(params, setAforoConfirmados, setAforoPorConfirmar) {

  const [data, setData] = useState(undefined);
  const [isFetching, setIsFetching] = useState(false);
  const [isLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetchData() {
    try {
      setIsFetching(true);
      let response;

      // search_by
      response = await clienteAxios.post('/aforo/search_by', { ...params });
      if (response.status === 200) {
        setData(response.data.data);
        setAforoConfirmados(response.data.aforo_confirmado)
        setAforoPorConfirmar(response.data.aforo_no_confirmado)
      } else {
        setData([]);
        setAforoConfirmados(0)
        setAforoPorConfirmar(0)
      }
      // stop fetching
      setIsFetching(false);
    } catch (e) {
      setIsFetching(false);
      setError(e);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  return { data, isFetching, isLoading, error, fetchData };
}


