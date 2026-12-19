// Shared table headers for migrated modules.
export const dashboardDespachos = [];

export const gestion_operaciones = [
  { id: 'numero_despacho', label: 'Despacho', align: 'left', minWidth: 90, sortable: true, sortKey: 'sort_despacho' },
  { id: 'cliente', label: 'Cliente', align: 'left', minWidth: 140, sortable: true, sortKey: 'sort_cliente' },
  { id: 'aduana', label: 'Aduana', align: 'left', minWidth: 90, sortable: true, sortKey: 'sort_aduana' },
  { id: 'nave', label: 'Nave / Viaje / Manifiesto', align: 'left', minWidth: 180 },
  { id: 'eta', label: 'ETA', align: 'left', minWidth: 100, sortable: true, sortKey: 'sort_eta' },
  { id: 'tipo', label: 'Tipo', align: 'center', minWidth: 70 },
  { id: 'estado', label: 'Estado', align: 'left', minWidth: 140 },
  { id: 'acciones', label: 'Acciones', align: 'center', minWidth: 120 }
];

export const cargas_operaciones = [
  { id: 'tipo', label: 'Tipo', align: 'left' },
  { id: 'marca', label: 'Marca', align: 'left' },
  { id: 'bulto', label: 'Bulto', align: 'left' },
  { id: 'embalaje', label: 'Embalaje', align: 'left' },
  { id: 'guia', label: 'Guía', align: 'left' }
];

export const contenedores_operaciones = [
  { id: 'contenedor', label: 'Contenedor', align: 'left' },
  { id: 'tipo', label: 'Tipo', align: 'left' },
  { id: 'sello', label: 'Sello', align: 'left' },
  { id: 'peso', label: 'Peso', align: 'left' },
  { id: 'estado', label: 'Estado', align: 'left' }
];

export const despacho_copiar_fcl = [
  { id: 'despacho', label: 'Despacho' },
  { id: 'cliente', label: 'Cliente' },
  { id: 'nave', label: 'Nave' },
  { id: 'manifiesto', label: 'Manifiesto' },
  { id: 'contenedores', label: 'Contenedores' }
];

export const despacho_copiar_lcl = [
  { id: 'despacho', label: 'Despacho' },
  { id: 'cliente', label: 'Cliente' },
  { id: 'nave', label: 'Nave' },
  { id: 'manifiesto', label: 'Manifiesto' },
  { id: 'cargas', label: 'Cargas' }
];

export const despacho_avisar = despacho_copiar_fcl;
export const despacho_avisar_lcl = despacho_copiar_lcl;

export const resumen_despacho = [
  { id: 'despacho', label: 'Despacho', align: 'left' },
  { id: 'cliente', label: 'Cliente', align: 'left' },
  { id: 'aduana', label: 'Aduana', align: 'left' },
  { id: 'nave', label: 'Nave', align: 'left' },
  { id: 'eta', label: 'ETA', align: 'left' },
  { id: 'estado', label: 'Estado', align: 'left' }
];

export const despacho_editar = [
  { id: 'campo', label: 'Campo' },
  { id: 'valor', label: 'Valor' }
];

export const contenedor_editar = [
  { id: 'contenedor', label: 'Contenedor' },
  { id: 'tipo', label: 'Tipo' },
  { id: 'sello', label: 'Sello' },
  { id: 'peso', label: 'Peso' },
  { id: 'acciones', label: 'Acciones' }
];

export const bulto_editar = [
  { id: 'tipo', label: 'Tipo' },
  { id: 'cantidad', label: 'Cantidad' },
  { id: 'descripcion', label: 'Descripción' },
  { id: 'acciones', label: 'Acciones' }
];

export const gestion_controller = [];
export const despacho_ejecutivo = [];
export const resumen_despacho_v2 = [];

export const despacho_pedidores = [
  { title: 'Despacho', props: {}, key: 'sort_despacho' },
  { title: 'Cliente', props: {}, key: 'sort_cliente' },
  { title: 'Ejecutivo', props: {} },
  { title: 'Aduana', props: {}, key: 'sort_aduana' },
  { title: 'ETA Llegada', props: {}, key: 'sort_eta' },
  { title: 'Estado', props: {} },
  { title: '', props: {} }
];

export const despacho_verifica = [
  { title: 'Despacho', props: {}, key: 'sort_despacho' },
  { title: 'Cliente', props: {}, key: 'sort_cliente' },
  { title: 'Aduana', props: {}, key: 'sort_aduana' },
  { title: 'ETA Llegada', props: {}, key: 'sort_eta' },
  { title: 'Estado', props: {} },
  { title: 'Documento DIN', props: {} },
  { title: '', props: {} }
];

export const detalle_verifica = [
  { title: 'Despacho', props: {}, key: 'sort_despacho' },
  { title: 'Cliente', props: {}, key: 'sort_cliente' },
  { title: 'Aduana', props: {}, key: 'sort_aduana' },
  { title: 'Nave', props: {}, key: 'sort_nave' },
  { title: 'ETA Llegada', props: {}, key: 'sort_eta' },
  { title: 'Estado', props: {}, key: 'sort_estado' },
  { title: 'Documento DIN', props: {}, key: 'sort_documento_din' }
];

const sx = { fontSize: { xs: 12, lg: 13 } };

export const tesoreria = [
  { title: 'Despacho', props: {}, key: 'sort_despacho' },
  { title: 'Tipo operación', props: {}, key: 'sort_tipo_operacion' },
  { title: 'Cliente', props: {}, key: 'sort_cliente' },
  { title: 'Aduana', props: {}, key: 'sort_aduana' },
  { title: 'Fecha Aceptación DIN', props: {}, key: 'sort_fecha_aceptacion' },
  { title: 'Fecha de Pago', props: {}, key: 'sort_fecha_pago' },
  { title: 'Estado de pago', props: {}, key: 'sort_estado' },
  { title: 'Documento', props: {}, key: 'sort_documento' },
  { title: 'Acción', props: {}, key: 'sort_accion' }
];

export const gestionTesoreria = [
  { title: '', props: { sx }, key: '' },
  { title: 'Despacho', props: { sx }, key: 'sort_numero_despacho' },
  { title: 'Pagar a', props: { sx }, key: '' },
  { title: 'Solicitado por', props: { sx }, key: '' },
  { title: 'Dirigido a', props: { sx }, key: '' },
  { title: 'Monto', props: { sx }, key: 'sort_monto_total' },
  { title: 'Fecha Solicitud', props: { sx }, key: 'sort_fecha_solicitud' },
  { title: 'Fecha Pago', props: { sx }, key: '' },
  { title: 'Comprobante Egreso', props: { sx }, key: '' },
  { title: 'Estado', props: { sx }, key: '' },
  { title: 'Facturas', props: { sx }, key: '' },
  { title: 'Solicitud', props: { sx }, key: '' },
  { title: '', props: { sx }, key: '' }
];

export const solicitudPago = [
  { title: '', props: { sx }, key: '' },
  { title: 'Despacho', props: { sx }, key: 'sort_numero_despacho' },
  { title: 'Pagar a', props: { sx }, key: '' },
  { title: 'Solicitado por', props: { sx }, key: '' },
  { title: 'Dirigido a', props: { sx }, key: '' },
  { title: 'Monto', props: { sx }, key: 'sort_monto_total' },
  { title: 'Fecha Solicitud', props: { sx }, key: 'sort_fecha_solicitud' },
  { title: 'Fecha Pago', props: { sx }, key: '' },
  { title: 'Egreso', props: { sx }, key: '' },
  { title: 'Estado', props: {}, key: '' },
  { title: 'Facturas', props: { sx }, key: '' },
  { title: '', props: { sx }, key: '' }
];

export const solicitudTraspaso = [
  { title: 'Despacho', props: { sx }, key: 'sort_numero_despacho' },
  { title: 'Proveedor', props: { sx }, key: '' },
  { title: 'Creado por', props: { sx }, key: '' },
  { title: 'Monto total', props: { sx }, key: 'sort_monto_total' },
  { title: 'Fecha Solicitud', props: { sx }, key: 'sort_fecha_solicitud' },
  { title: 'Nro. Traspaso', props: { sx }, key: '' },
  { title: 'Estado', props: { sx }, key: '' },
  { title: 'Despachos pagados', props: { sx }, key: '' }
];

export const facturasTraspaso = [
  { title: 'Nro. Factura', props: { sx }, key: '' },
  { title: 'Fecha Factura', props: { sx }, key: 'sort_fecha_comprobante' },
  { title: 'Monto', props: { sx }, key: 'sort_monto_total' },
  { title: 'Despacho', props: { sx }, key: 'sort_numero_despacho' },
  { title: 'Nro. Traspaso', props: { sx }, key: '' }
];

export const facturasSeleccionadasTraspaso = [
  { title: '', props: { sx }, key: '' },
  { title: 'Nro. Factura', props: { sx }, key: '' },
  { title: 'Monto', props: { sx }, key: 'sort_monto_total' }
];

export const facturasPendientesTesoreria = [
  { title: 'Despacho', props: {}, key: 'sort_numero_despacho' },
  { title: 'Pagar a', props: {}, key: '' },
  { title: 'Solicitante', props: {}, key: '' },
  { title: 'Dirigido a', props: {}, key: '' },
  { title: 'Monto', props: {}, key: 'sort_monto_total' },
  { title: 'Fecha Solicitud', props: {}, key: 'sort_fecha_solicitud' },
  { title: 'Egreso', props: {}, key: '' },
  { title: 'Estado Pago y SIGAD', props: {}, key: '' },
  { title: 'Facturas', props: {}, key: '' },
  { title: 'Motivo', props: {}, key: '' }
];

export const tesoreriaConfirmarPago = [
  { title: '', props: {}, key: '' },
  { title: '', props: {}, key: '' },
  { title: 'Despacho', props: {}, key: 'sort_numero_despacho' },
  { title: 'Pagar a', props: {}, key: '' },
  { title: 'Solicitado por', props: {}, key: '' },
  { title: 'Dirigido a', props: {}, key: '' },
  { title: 'Monto', props: {}, key: 'sort_monto_total' },
  { title: 'Fecha Solicitud', props: {}, key: 'sort_fecha_solicitud' },
  { title: 'Fecha Pago', props: {}, key: '' },
  { title: 'Egreso', props: {}, key: '' },
  { title: 'Facturas', props: {}, key: '' },
  { title: 'Estado', props: {}, key: '' },
  { title: '', props: {}, key: '' }
];

export const tesoreriaConfirmarPagoNoAutorizado = [
  { title: '', props: {}, key: '' },
  { title: '', props: {}, key: '' },
  { title: 'Despacho', props: {}, key: 'sort_numero_despacho' },
  { title: 'Pagar a', props: {}, key: '' },
  { title: 'Solicitado por', props: {}, key: '' },
  { title: 'Dirigido a', props: {}, key: '' },
  { title: 'Monto', props: {}, key: 'sort_monto_total' },
  { title: 'Fecha Solicitud', props: {}, key: 'sort_fecha_solicitud' },
  { title: 'Fecha Pago', props: {}, key: '' },
  { title: 'Estado', props: {}, key: '' },
  { title: 'Facturas', props: {}, key: '' },
  { title: '', props: {}, key: '' }
];

export const tesoreriaFacturasEditadas = [
  { title: 'Despacho', props: {}, key: 'sort_numero_despacho' },
  { title: 'Pagar a', props: {}, key: '' },
  { title: 'Solicitado por', props: {}, key: '' },
  { title: 'Dirigido a', props: {}, key: '' },
  { title: 'Monto', props: {}, key: 'sort_monto_total' },
  { title: 'Fecha Solicitud', props: {}, key: 'sort_fecha_solicitud' },
  { title: 'Fecha Pago', props: {}, key: '' },
  { title: 'Egreso', props: { sx }, key: '' },
  { title: 'Estado', props: {}, key: '' },
  { title: 'Facturas', props: {}, key: '' },
  { title: '', props: {}, key: '' }
];

export const gestionTesoreriaDetalle = [
  { title: 'Despacho', props: { sx }, key: '' },
  { title: 'Cliente', props: { sx }, key: '' },
  { title: 'Concepto', props: { sx }, key: '' },
  { title: 'Cod. Factura', props: { sx }, key: '' },
  { title: 'Nro. Factura', props: { sx }, key: '' },
  { title: 'Fecha Factura', props: { sx }, key: '' },
  { title: 'Monto', props: { sx }, key: '' },
  { title: 'Factura', props: { sx }, key: '' }
];

export const gestionTraspasoDetalle = [
  { title: 'Despacho', props: { sx }, key: '' },
  { title: 'Cliente', props: { sx }, key: '' },
  { title: 'Tipo solicitud', props: { sx }, key: '' },
  { title: 'Nro. Factura', props: { sx }, key: '' },
  { title: 'Fecha Factura', props: { sx }, key: '' },
  { title: 'Monto', props: { sx }, key: '' },
  { title: 'Estado', props: { sx }, key: '' },
  { title: 'Factura', props: { sx }, key: '' },
  { title: '', props: {}, key: '' }
];

export const cuadreContable = [
  { title: 'Nro Cuenta', props: { sx }, key: '' },
  { title: 'Cuenta', props: { sx }, key: '' },
  { title: 'Valor', props: { sx }, key: '' }
];

export const carpetaDigitalSolicitudes = [
  { title: 'Tipo Documento', props: {}, key: '' },
  { title: 'Fecha Solicitud', props: {}, key: '' },
  { title: 'De', props: {}, key: '' },
  { title: 'Para', props: {}, key: '' },
  { title: 'Subir Documento', props: {}, key: '' }
];

export const carpetaDigitalDocumentos = [
  { title: 'Nombre', props: {}, key: '' },
  { title: 'Subido por', props: {}, key: '' },
  { title: 'Subido en', props: {}, key: '' },
  { title: 'Acciones', props: {}, key: '' }
];

export const carpetaDigitalHistorial = [
  { title: 'Tipo Documento', props: {}, key: '' },
  { title: 'Fecha Solicitud', props: {}, key: '' },
  { title: 'De', props: {}, key: '' },
  { title: 'Para', props: {}, key: '' },
  { title: 'Estado', props: {}, key: '' }
];

export const solicitudesIndex = [
  { title: 'Despacho', props: {}, key: '' },
  { title: 'De', props: {}, key: '' },
  { title: 'Para', props: {}, key: '' },
  { title: 'Fecha Solicitud', props: {}, key: '' },
  { title: 'Documento', props: {}, key: '' },
  { title: 'Acción', props: {}, key: '' }
];

export const solicitudesIndexHistorial = [
  { title: 'Despacho', props: {}, key: '' },
  { title: 'De', props: {}, key: '' },
  { title: 'Para', props: {}, key: '' },
  { title: 'Fecha Solicitud', props: {}, key: '' },
  { title: 'Documento', props: {}, key: '' },
  { title: 'Estado', props: {}, key: '' }
];


export const registro_procesos = [
  { title: 'Fecha/Hora', props: {}, key: '' },
  { title: 'Nombre', props: {}, key: '' },
  { title: 'Acción', props: {}, key: '' }
];

export const estadoRobots = [
  { title: 'Nombre Robot', props: {}, key: 'sort_nombre' },
  { title: 'Despacho', props: {}, key: 'sort_nombre' },
  { title: 'Inscripción', props: {}, key: 'sort_nombre' },
  { title: 'Fecha Inicio', props: {}, key: 'sort_fecha_inicio' },
  { title: 'Fecha Término', props: {}, key: 'sort_fecha_fin' },
  { title: 'Estado', props: {}, key: 'sort_estado' }
];

export const misCredenciales = [
  { title: 'Aduana', props: {}, key: 'sort_aduana' },
  { title: 'Almacén', props: {}, key: 'sort_almacen' },
  { title: 'Usuario', props: {}, key: 'sort_usuario' },
  { title: 'Contraseña', props: {}, key: 'sort_password' },
  { title: 'Fecha Modificación', props: {}, key: 'sort_modificacion_fecha' },
  { title: 'Modificado por', props: {}, key: 'sort_modificacion_usuario' },
  { title: 'Acción', props: {}, key: 'sort_accion' }
];

export const misCredencialesDin = [
  { title: 'Agente', props: {}, key: 'sort_aduana' },
  { title: 'Usuario', props: {}, key: 'sort_usuario' },
  { title: 'Contraseña', props: {}, key: 'sort_password' },
  { title: 'Fecha Modificación', props: {}, key: 'sort_modificacion' },
  { title: 'Modificado por', props: {}, key: 'sort_modificacion_usuario' },
  { title: 'Acción', props: {}, key: 'sort_accion' }
];

export const perfiles_usuario = [
  { title: 'Nombre', props: {}, key: 'sort_name' },
  { title: 'Correo', props: {}, key: 'sort_correo' },
  { title: 'Perfil', props: {}, key: 'sort_cargo' },
  { title: 'Cliente', props: {}, key: 'sort_cliente' },
  { title: '', props: {}, key: '' }
];

export const grupos_usuario = [
  { title: 'Nombre', props: {}, key: 'sort_name' },
  { title: 'Descripción', props: {}, key: 'sort_descripcion' },
  { title: 'Usuarios', props: {}, key: 'sort_usuarios' },
  { title: '', props: {}, key: '' }
];
