'use client';

import { useState, useEffect } from 'react';
import clienteAxiosCloud from '@/config/axiosCloud';

export default function useGetPendingClients(
  filter = { skip: 0, limit: 25, buscar: '', status: false, habilitado: true }
) {
  const [pendingData, setPendingData] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(false);
  const [pendingLength, setPendingLength] = useState(null);
  const [pendingError, setPendingError] = useState(null);
  const [initialFilter] = useState(filter);

  async function fetchData(searchFilter) {
    try {
      setPendingLoading(true);
      const response = await clienteAxiosCloud.post('/beneficiario/search_by', searchFilter);
      setPendingLength(response.data.cantidad_clientes);
      setPendingData(response.data.data);
      setPendingLoading(false);
    } catch (err) {
      setPendingError(err);
      setPendingLoading(false);
    }
  }

  useEffect(() => {
    fetchData(initialFilter);
  }, [initialFilter]);

  return {
    pendingData,
    pendingLoading,
    fetchPendingData: (externalFilter) => fetchData(externalFilter),
    pendingLength,
    pendingError
  };
}
