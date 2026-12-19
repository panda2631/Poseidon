'use client';

import { useState, useEffect } from 'react';
import clienteAxiosCloud from '@/config/axiosCloud';
import clienteAxios from '../../../config/axios';

export default function useGetDespachosData(params) {

  const [data, setData] = useState(undefined);
  const [isFetching, setIsFetching] = useState(false);
  const [isLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetchData() {

    try {
      setIsFetching(true);
      let response;

      // search_by
      response = await clienteAxiosCloud.post('/despachos_export/search_by', params);
      if (response.status === 200 && response.data.data.length > 0) {
        setData(response.data);
      } else {
        setData({
          cantidad_despachos: 0,
          data: [],
        });
      }

      // stop fetching
      setIsFetching(false);

    } catch (e) {
      setIsFetching(false);
      setError(e);
    }
  }

  useEffect(() => {
    fetchData(params);
  }, [params]);

  return { data, isFetching, isLoading, error, fetchData };

}



