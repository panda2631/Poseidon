'use client';

import { useState, useEffect } from 'react';
import clienteAxiosCloud from '@/config/axiosCloud';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

export default function useGetDashboard(filtroDashboard) {
  const [despachos, setDespachos] = useState(undefined);
  const [despachosFiltrados, setDespachosFiltrados] = useState(undefined);
  const [cantidadAceptadas, setCantidadAceptadas] = useState(0);
  const [cantidadRetiradas, setCantidadRetiradas] = useState(0);
  const [cantidadPagadas, setCantidadPagadas] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const user = getUsuarioLogeado();
        const objEnviar = { fecha: new Date(), id_usuario: user?._id };
        const res = await clienteAxiosCloud.post('/despacho_dashboard/dashboard/', objEnviar);
        if (res.status === 200) {
          setDespachos(res.data.data);
          setCantidadAceptadas(res.data.aceptados);
          setCantidadRetiradas(res.data.retiros);
          setCantidadPagadas(res.data.pagos);
        }
      } catch (e) {
        setError(e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (despachos && filtroDashboard) {
      let dataFiltrada;
      if (filtroDashboard === 'aceptadas') dataFiltrada = despachos.filter((el) => el.aceptado === 1);
      if (filtroDashboard === 'retiradas') dataFiltrada = despachos.filter((el) => el.retiro === 1);
      if (filtroDashboard === 'pagadas') dataFiltrada = despachos.filter((el) => el.pago === 1);
      setDespachosFiltrados(dataFiltrada);
    } else if (!filtroDashboard) {
      setDespachosFiltrados(undefined);
    }
  }, [filtroDashboard, despachos]);

  return { despachosFiltrados, cantidadAceptadas, cantidadPagadas, cantidadRetiradas, loading, error };
}
