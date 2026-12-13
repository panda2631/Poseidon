import { useState, useEffect } from 'react';
import clienteAxios from "../../../config/axios";

export default function useGetNoRetiradosData(params, setNoRetiradosTotales, setNoRetirados4Dias) {

  const [data, setData] = useState(undefined);
  const [dataExcel, setDataExcel] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [isLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetchData() {
    try {
      setIsFetching(true);
      let response;

      // search_by
      response = await clienteAxios.post('/despachos/v2/search_by_no_retirados', { ...params });
      if (response.status === 200 && response.data.data.length > 0) {
        setData(response.data);
        setNoRetiradosTotales(response.data.total || 0)
        setNoRetirados4Dias(response.data.cantidad_alertas || 0)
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

  return { data, isFetching, isLoading, error, fetchData, dataExcel };
}



