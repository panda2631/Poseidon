'use client';

import { useEffect, useState } from 'react';
import clienteAxios from '@/config/axios'


function useGetSolicitudesDocumentos(params, nombreUsuarioLogeado) {
   const [data, setData] = useState(undefined)
   const [cantidadRecibidas, setCantidadRecibidas] = useState(0)
   const [cantidadEnviadas, setCantidadEnviadas] = useState(0)
   const [cargando, setCargando] = useState(false)
   const [error, setError] = useState(undefined)


   async function fetchData() {
      setCargando(true)

      const defaultParams = {
         numero_despacho: '',
         solicitado: '',
         solicitante: '',
         anulado: false,
         terminado: false
      }

      try {
         const resFiltro = await clienteAxios.post('/solicitud_documentos/search_by', params)
         const resTodas = await clienteAxios.post('/solicitud_documentos/search_by', defaultParams)

         if (resFiltro.status === 200 && resTodas.status === 200) {
            const solicitudesFiltradas = resFiltro.data.result
            setData(solicitudesFiltradas)

            const solicitudesTodas = resTodas.data.result
            const recibidas = solicitudesTodas.filter(el => el.solicitado === nombreUsuarioLogeado)
            const enviadas = solicitudesTodas.filter(el => el.solicitante === nombreUsuarioLogeado)
            setCantidadRecibidas(recibidas.length)
            setCantidadEnviadas(enviadas.length)
            setCargando(false)
         } else {
            setError('No es posible obtener las solicitudes en estos momentos. Intente nuevamente.')
            setCargando(false)
         }
      } catch (error) {
         setError(error)
         setCargando(false)
      }
   }


   useEffect(() => {
      fetchData()
   }, [params])
   return { data, cantidadRecibidas, cantidadEnviadas, cargando, error, fetchData }
}

export default useGetSolicitudesDocumentos