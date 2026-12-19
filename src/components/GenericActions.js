export function formatearFechaHoraMinuto(fecha) {
  if (!fecha) return null;
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return fecha;
  return d.toLocaleString('es-CL');
}

export function formatearFechaSumarHora(fecha, horas = 0) {
  if (!fecha) return null;
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(d.getHours() + horas);
  return d.toISOString();
}

export function formateoParaFechaStartCalendario(fecha) {
  if (!fecha) return undefined;
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return fecha;
  return d.toISOString().slice(0, 10);
}

export function formateoParaFechaStartCalendarioNew(fecha) {
  if (!fecha) return undefined;
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return fecha;
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export {
  fechaAyer,
  fechaAyerDiaMesAnio,
  formatearFecha,
  formatearFechaConGuion,
  formatearFechaHoraMinutoSegundo,
  formatearFechaRestarHora,
  removeItemFromArr,
  formatearFechaConGuionYYYYMMDDMasUnDia,
  formatearFechaISO,
  formatearFechaConGuionYYYYMMDD,
  formatearFechaDDMesYYYYHora,
  fechaSeparadorBarraDDMMYYYY,
  fechaSeparadorGuionDDMMYYYY
} from './GenericActions/index';
