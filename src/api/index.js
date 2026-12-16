import clienteAxios from '@/config/axios';
import clienteAxiosCloud from '@/config/axiosCloud';

export const NO_REFRESH = { refetchInterval: false, refetchOnReconnect: false, refetchOnWindowFocus: false };

export const getDespachos = async (filtro) => {
  const numero_despacho = filtro?.numero_despacho;
  if (numero_despacho) {
    await clienteAxios.post('/despachos/search_detail', { numero_despacho });
  }
  const response = await clienteAxiosCloud.post('/despachos/search_by', filtro);
  return { despachos: response.data.data, cantidad_despachos: response.data.cantidad_despachos };
};

export const getDespachoByNumero = async (filtro) => {
  let response = await clienteAxiosCloud.post(`/despachos/search_by`, filtro);
  if (response?.data?.length < 1) {
    let sigat_response = await clienteAxios.post('/despachos/search_detail', { numero_despacho: filtro.numero_despacho });
    if (sigat_response.status === 200 && Object.keys(sigat_response?.data || {}).length > 0)
      return { despachos: [sigat_response?.data], cantidad_despachos: 1 };
    return { despachos: [], cantidad_despachos: 0 };
  }
  return { despachos: response.data, cantidad_despachos: 1 };
};

export const getClientes = async () => {
  let response = await clienteAxios.get('/clientes');
  return response.data.clientes;
};

export const getClientesAsociados = async (idUsuarioLogeado) => {
  let response = await clienteAxios.post('/clientes/get_clientes', { id_usuario: idUsuarioLogeado });
  return response.data.clientes;
};

export const getNaves = async () => {
  let response = await clienteAxios.get('/naves');
  return response.data.naves;
};

export const getAduanas = async () => {
  let response = await clienteAxios.get('/aduanas');
  return response.data;
};

export const getNameAduanas = async () => {
  let response = await clienteAxios.get('/aduanas');
  return response.data;
};

export const getViajes = async (nave) => {
  let url = `/viajes${nave ? `?nave=${nave}` : ''}`;
  let response = await clienteAxios.get(url);
  return response.data.naves;
};

export const getManifiestos = async (nave) => {
  let url = `/manifiestos${nave ? `?nave=${nave}` : ''}`;
  let response = await clienteAxios.get(url);
  return response.data.naves;
};

export const getEjecutivos = async () => {
  let response = await clienteAxios.get(`/despachos/ejecutivo/filter`);
  return response.data.ejecutivoNombre;
};

export const getPedidores = async () => {
  let response = await clienteAxios.get(`/despachos/pedidor/filter`);
  return response.data.pedidorNombre;
};

export const getPerfiles = async () => {
  let response = await clienteAxios.get('/perfiles');
  return response.data;
};

export const getUsuarios = async () => {
  let response = await clienteAxiosCloud.get('/usuarios');
  return [...response.data].map((user) => ({ ...user, fullName: `${user.nombres} ${user.apellidos}` }));
};

export const getProgresoDespacho = async (numero_despacho) => {
  let response = await clienteAxios.post('/despachos/search_detail', { numero_despacho });
  return response?.data;
};

export const getDocumentosDetail = async (numero_despacho) => {
  let response = await clienteAxios.post('/despachos/get_documentos_detail', { numero_despacho });
  return response?.data;
};

export const getDespachosOperaciones = async (params) => {
  const numero_despacho = params?.numero_despacho;
  if (numero_despacho) {
    try {
      await clienteAxios.post('/despachos/search_detail', { numero_despacho });
    } catch (e) {
      // non-blocking; listado cloud sigue siendo la fuente principal
    }
  }
  const response = await clienteAxiosCloud.post('/despachos/operador/search_by', params);
  return { despachos: response.data.data, cantidad_despachos: response.data.cantidad_despachos };
};

export const postValidacionContenedores = async (payload) => {
  const response = await clienteAxios.post('/despachos/validar_contenedores', payload);
  return response.data;
};

export const postSubidaContenedores = async (payload) => {
  const response = await clienteAxios.post('/despachos/subir_contenedores', payload);
  return response.data;
};

// ---- Nave/calendar actions used by Home calendar modal ----
export const putNave = async (nave) => {
  try {
    return await clienteAxios.post('/naves/actualizar_eta', nave);
  } catch (e) {
    return e?.response;
  }
};

export const putNaveCalendar = async (nave) => {
  try {
    return await clienteAxios.post('/naves/actualizar_eta_calendar', nave);
  } catch (e) {
    return e?.response;
  }
};

export const deleteNave = async (nave) => {
  try {
    return await clienteAxios.post('/naves/eliminar_nave', nave);
  } catch (e) {
    return e?.response;
  }
};

export const postNave = async (nave) => {
  try {
    return await clienteAxios.post('/naves/crear_evento', nave);
  } catch (e) {
    return e?.response;
  }
};

export const getNotificacionesTop10 = async () => {
  try {
    return await clienteAxiosCloud.get('/notificaciones_carpeta_digital/top10');
  } catch (e) {
    return e?.response || { status: 500, data: [] };
  }
};

export const getCalendarioAduana = async (params) => {
  const response = await clienteAxios.post('/despachos/get_calendario_aduana', params);
  return response;
};

export const putCalendarioAduana = async (payload) => {
  const response = await clienteAxios.post('/despachos/actualizar_calendario_aduana', payload);
  return response;
};

export const updateArrayDespachos = async (despachos) => {
  const res = await clienteAxios.put('/despachos/update_resumen_despachos', despachos);
  return res.data;
};

export const postComentario = async (apunte, numero_despacho) => {
  const perfil = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('UserLogged') || 'null') : null;
  const id = perfil ? perfil._id : undefined;
  const tipoPerfil = perfil?.perfil?.nombre;
  const nuevoApunte = {
    emisor: id,
    tipo: tipoPerfil,
    nota: apunte,
    numero_despacho
  };

  try {
    const response = await clienteAxios.post('notas', nuevoApunte);
    return response.status;
  } catch (error) {
    return error;
  }
};
