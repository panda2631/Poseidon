import { useState, useEffect } from 'react';
import clienteAxios, { cloudEndpoint } from '../../../config/axios';


export default function useGetSolicitudes(filter) {
  const [data, setData] = useState([]);
  const [dataExcel, setDataExcel] = useState([]);
  const [length, setLength] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


  async function fetchData(filter) {
    try {
      setLoading(true);
      const response = await clienteAxios.post(cloudEndpoint('/pagos/v2/search_by_sigad'), filter);
      setData(response.data.result)
      setLength(response.data.cantidad_pagos)

      const responseNoLimit = await clienteAxios.post(cloudEndpoint('/pagos/v2/search_by_sigad'), { ...filter, limit: response.data.cantidad_pagos });
      setDataExcel(responseNoLimit.data.result)
      setLoading(false);
    } catch (error) {
      setLoading(false)
      setError(error);
    }
  }

  useEffect(() => {
    fetchData(filter)
  }, [filter])

  return { dataExcel, data, setData, length, loading, error, fetchData };
}
