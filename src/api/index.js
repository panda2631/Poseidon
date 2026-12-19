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

export const getDocumentosExpoDetail = async (numero_despacho) => {
  try { return await clienteAxios.get('/expo/documentos/detalle-documentos/' + numero_despacho); } catch (e) { return null; }
};

const getLoggedUserId = () => {
  if (typeof window === 'undefined') return undefined;
  try {
    return JSON.parse(localStorage.getItem('UserLogged') || 'null')?._id;
  } catch (e) {
    return undefined;
  }
};

export const getSolicitudesPagos = async (filtro) => {
  try {
    const _id = getLoggedUserId();
    const response = await clienteAxios.post('pagos/search_by', { ...filtro, id: _id });
    if (response.status === 200) {
      return { data: response.data.result, count: response.data.cantidad_pagos };
    }
  } catch (error) {
    return error;
  }
};

export const getPagosDuplicados = async (params) => {
  try {
    const response = await clienteAxios.post('pagos/search_by', params);
    if (response.status === 200) {
      return { data: response.data.result, count: 1 };
    }
    return { data: [], count: 1 };
  } catch (error) {
    return error;
  }
};

export const getConfirmacionesPagos = async (filtro) => {
  try {
    const _id = getLoggedUserId();
    const response = await clienteAxiosCloud.post('/pagos/v2/search_by_totales', { ...filtro, id: _id });
    if (response.status === 200) {
      return {
        data: response.data.result,
        count: response.data.cantidad_pagos,
        count_pedro: response.data.count_pedro,
        count_angela: response.data.count_angela,
        count_ramon: response.data.count_ramon,
        count_arnoldo: response.data.count_arnoldo,
        count_francisca: response.data.count_francisca
      };
    }
  } catch (error) {
    return error;
  }
};

export const getSolicitudesTraspaso = async (filtro) => {
  try {
    const _id = getLoggedUserId();
    const response = await clienteAxiosCloud.post('/pagos/v2/traspaso/search_by', { ...filtro, id: _id });
    if (response.status === 200) {
      return { data: response.data.result, count: response.data.cantidad_pagos };
    }
  } catch (error) {
    return error;
  }
};

export const getFacturasTraspaso = async (filtro) => {
  try {
    const _id = getLoggedUserId();
    const response = await clienteAxiosCloud.post('/pagos/v2/search_by_detalle', { ...filtro, id: _id });
    if (response.status === 200) {
      return { data: response.data.result };
    }
    return { data: [] };
  } catch (error) {
    return error;
  }
};

export const getSolicitudesEditadasPagos = async (filtro) => {
  try {
    const _id = getLoggedUserId();
    const response = await clienteAxios.post('pagos/search_by_aprobacion', { ...filtro, id: _id });
    if (response.status === 200) {
      return { data: response.data.result, count: response.data.cantidad_pagos };
    }
  } catch (error) {
    return error;
  }
};

export const getAltoMonto = async (filtro) => {
  try {
    const response = await clienteAxios.post('/credenciales_pagos/validacion_alto_monto', filtro);
    if (response.status === 200) {
      return { data: response.data };
    }
  } catch (error) {
    return error;
  }
};

export const getDespachosPagados = async (filtro) => {
  const numero_despacho = filtro?.numero_despacho;
  if (numero_despacho) {
    await clienteAxios.post('/despachos/search_detail', { numero_despacho });
  }
  const response = await clienteAxiosCloud.post('/despachos/tesoreria/search_by', filtro);
  return response.data;
};

export const getDespachosPagadosDetail = async (filtro) => {
  const responseDetail = await getProgresoDespacho(filtro);
  if (responseDetail?.numeroDespacho) {
    const responseSearchBy = await clienteAxiosCloud.post('/despachos/tesoreria/search_by', filtro);
    return { despachos_pagados: responseSearchBy.data.data };
  }
};

export const postSolicitudDocumentos = async (solicitud) => {
  const response = await clienteAxios.post('/solicitud_documentos', solicitud);
  return response.data;
};

export const putSolicitudDocumentos = async (solicitud) => {
  const response = await clienteAxios.put('/solicitud_documentos', solicitud);
  return response.data;
};

export const postObtenerSolicitudDocumentoPorDespacho = async (params) => {
  const response = await clienteAxios.post('/solicitud_documentos/search_by', params);
  return response.data;
};

export const getUsuariosSolicitudDocumento = async () => {
  const response = await clienteAxios.get('/solicitud_documentos/get_usuarios');
  return response.data.data;
};

export const postFileUpload = async (formData) => {
  const response = await clienteAxios.post('/file/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  return response.data;
};

export const putMandato = async (solicitud) => {
  const response = await clienteAxiosCloud.put('/mandatos/mandato', solicitud);
  return response.data;
};

export const postMandato = async (solicitud) => {
  const response = await clienteAxios.post('/mandato', solicitud);
  return response.data;
};

export const obtenerBancosTEF = async () => {
  const response = await clienteAxiosCloud.get('/beneficiario/get_bancos');
  return response.data;
};

export const getFechaStacking = async (solicitud) => {
  const response = await clienteAxiosCloud.post('/aduana/CYT_STK', solicitud, {
    headers: { 'Content-Type': 'application/json' }
  });
  return response.data;
};

export const getContenedorAduana = async (solicitud) => {
  const response = await clienteAxiosCloud.post('/aduana/CYT_CONTENEDOR', solicitud, {
    headers: { 'Content-Type': 'application/json' }
  });
  return response.data;
};

export const getCredenciales = async (alias) => {
  if (typeof alias === 'string' && alias.length > 1) {
    const response = await clienteAxios.post('/credenciales/search_by', { alias });
    return response.data;
  }

  const response = await clienteAxios.post('/credenciales/search_by');
  return response.data;
};

export const getCredencialesDin = async () => {
  const response = await clienteAxios.post('/credenciales_din/search_by');
  return response.data;
};

export const getCredencialesBanco = async () => {
  const response = await clienteAxios.get('/credenciales_pagos');
  return response.data;
};

export const getHistorialRobot = async (robot) => {
  const response = await clienteAxios.post('/despachos/robots_logs', robot);
  return response.data;
};

export const getUsuariosGrupo = async () => {
  const response = await clienteAxiosCloud.get('/grupos_usuarios/usuarios');
  return response.data.data;
};


