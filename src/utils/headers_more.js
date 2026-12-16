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
