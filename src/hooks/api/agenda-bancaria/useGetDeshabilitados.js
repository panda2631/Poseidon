'use client';

import { useState, useEffect } from 'react';
import clienteAxiosCloud from '@/config/axiosCloud';

export default function useGetDeshabilitados(
  filter = { skip: 0, limit: 25, buscar: '', status: true, habilitado: false }
) {
  const [deshabilitadoData, setDeshabilitadoData] = useState([]);
  const [deshabilitadoLoading, setDeshabilitadoLoading] = useState(false);
  const [deshabilitadoLength, setDeshabilitadoLength] = useState(null);
  const [deshabilitadoError, setDeshabilitadoError] = useState(null);
  const [initialFilter] = useState(filter);

  async function fetchData(searchFilter) {
    try {
      setDeshabilitadoLoading(true);
      const response = await clienteAxiosCloud.post('/beneficiario/search_by', searchFilter);
      setDeshabilitadoLength(response.data.cantidad_clientes);
      setDeshabilitadoData(response.data.data);
      setDeshabilitadoLoading(false);
    } catch (err) {
      setDeshabilitadoError(err);
      setDeshabilitadoLoading(false);
    }
  }

  useEffect(() => {
    fetchData(initialFilter);
  }, [initialFilter]);

  return {
    deshabilitadoData,
    deshabilitadoLoading,
    fetchDeshabilitadoData: (externalFilter) => fetchData(externalFilter),
    deshabilitadoLength,
    deshabilitadoError
  };
}
