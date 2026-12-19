'use client';

import { useState, useEffect } from 'react';
import clienteAxiosCloud from '@/config/axiosCloud';

export default function useGetAcceptedClients(
  filter = { skip: 0, limit: 25, buscar: '', status: true, habilitado: true }
) {
  const [acceptedData, setAcceptedData] = useState([]);
  const [acceptedLoading, setLoading] = useState(false);
  const [acceptedLength, setAcceptedLength] = useState(null);
  const [acceptedError, setAcceptedError] = useState(null);
  const [initialFilter] = useState(filter);

  async function fetchData(searchFilter) {
    try {
      setLoading(true);
      const response = await clienteAxiosCloud.post('/beneficiario/search_by', searchFilter);
      setAcceptedLength(response.data.cantidad_clientes);
      setAcceptedData(response.data.data);
      setLoading(false);
    } catch (err) {
      setAcceptedError(err);
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData(initialFilter);
  }, [initialFilter]);

  return {
    acceptedData,
    acceptedLoading,
    fetchAcceptedData: (externalFilter) => fetchData(externalFilter),
    acceptedLength,
    acceptedError
  };
}
