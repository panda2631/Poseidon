
export const fechaAyer = () => {

  let fechaAFormatear = new Date();

  let DIA_EN_MILISEGUNDOS = 24 * 60 * 60 * 1000;
  let ayer = new Date(fechaAFormatear.getTime() - DIA_EN_MILISEGUNDOS);

  let dd = String(ayer.getDate()).padStart(2, "0");
  let mm = String(ayer.getMonth() + 1).padStart(2, "0");
  let yyyy = ayer.getFullYear();

  ayer = yyyy + "-" + mm + "-" + dd;
  return ayer;
}

export const fechaAyerDiaMesAnio = () => {

  let fechaAFormatear = new Date();

  let DIA_EN_MILISEGUNDOS = 24 * 60 * 60 * 1000;
  let ayer = new Date(fechaAFormatear.getTime() - DIA_EN_MILISEGUNDOS);

  let dd = String(ayer.getDate()).padStart(2, "0");
  let mm = String(ayer.getMonth() + 1).padStart(2, "0");
  let yyyy = ayer.getFullYear();
  let yyyyDosDigitos = yyyy.toString().substr(-2);

  ayer = dd + "-" + mm + "-" + yyyyDosDigitos;
  return ayer;
}

export const formatearFecha = (fecha) => {

  if (fecha) {
    let fechaAFormatear = new Date(fecha);

    let dd = String(fechaAFormatear.getDate()).padStart(2, "0");
    let mm = String(fechaAFormatear.getMonth() + 1).padStart(2, "0");
    let yyyy = fechaAFormatear.getFullYear();

    fechaAFormatear = dd + "/" + mm + "/" + yyyy;
    return fechaAFormatear;
  } else {
    return fecha;
  }
};

export const formatearFechaConGuion = (fecha) => {

  if (fecha) {
    let fechaAFormatear = new Date(fecha);

    let dd = String(fechaAFormatear.getDate() + 1).padStart(2, "0");
    let mm = String(fechaAFormatear.getMonth() + 1).padStart(2, "0");
    let yyyy = fechaAFormatear.getFullYear();

    fechaAFormatear = mm + "-" + dd + "-" + yyyy;
    return fechaAFormatear;
  } else {
    return fecha;
  }
};

export const formatearFechaHoraMinuto = (fecha) => {
  if (fecha && fecha.includes("T")) {
    let fechaAFormatear = new Date(fecha);

    let dd = String(fechaAFormatear.getDate()).padStart(2, "0");
    let mm = String(fechaAFormatear.getMonth() + 1).padStart(2, "0");
    let yyyy = fechaAFormatear.getFullYear();

    //como la fecha viene en formato iso (2011-10-05T14:48:00.000Z), separamos la fecha con las horas, minutos y
    //guardamos lo que queremos en las variables por cada corte que hagamos.

    let fechaSplit = fecha.split("T");
    let HH = fechaSplit[1];

    HH = HH?.split(":");

    let minutos = HH ? HH[1] : '00';

    HH = HH ? HH[0] : '00';

    fechaAFormatear = dd + "/" + mm + "/" + yyyy + " " + HH + ":" + minutos;
    return fechaAFormatear;

  } else {
    return fecha;
  }
};

export const formatearFechaHoraMinutoSegundo = (fecha) => {
  if (
    typeof fecha === 'string' &&
    fecha.includes('T') &&
    !isNaN(Date.parse(fecha))
  ) {
    const f = new Date(fecha);
    const dd = String(f.getUTCDate()).padStart(2, '0');
    const mm = String(f.getUTCMonth() + 1).padStart(2, '0');
    const yyyy = f.getUTCFullYear();
    const hh = String(f.getUTCHours()).padStart(2, '0');
    const min = String(f.getUTCMinutes()).padStart(2, '0');

    return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
  } else {
    //console.warn("Fecha con formato inválido:", fecha);
    return fecha; // o podés retornar null, 'Fecha inválida', etc.
  }
};

export const formatearFechaRestarHora = (fecha, horasMenos) => {
  //Recibe fecha en formato iso (2011-10-05T14:48:00.000Z) y un número para horasMenos
  if (fecha) {
    let fechaAFormatear = new Date(fecha);

    const dd = String(fechaAFormatear.getDate()).padStart(2, "0");
    const mm = String(fechaAFormatear.getMonth() + 1).padStart(2, "0");
    const yyyy = fechaAFormatear.getFullYear();
    const fechaSplit = fecha.split("T");

    let HH = fechaSplit[1];
    HH = HH.split(":");

    const minutos = HH[1];

    HH = HH[0];

    fechaAFormatear = dd + "-" + mm + "-" + yyyy + " " + (HH - horasMenos) + ":" + minutos;
    return fechaAFormatear;
  } else {
    return fecha;
  }
};

export function removeItemFromArr(arr, item) {
  return arr.filter(e => e.numero !== item)

}

export const formatearFechaConGuionYYYYMMDDMasUnDia = (fecha) => {
  if (fecha) {
    let fechaAFormatear = new Date(fecha);
    let dd = String(fechaAFormatear.getDate() + 1).padStart(2, "0");
    let mm = String(fechaAFormatear.getMonth() + 1).padStart(2, "0");
    let yyyy = fechaAFormatear.getFullYear();
    fechaAFormatear = yyyy + "-" + mm + "-" + dd;
    return fechaAFormatear;
  } else
    return fecha;
};

export const formatearFechaISO = (fecha) => {
  if (fecha) {
    const d = new Date(fecha);
    if (Number.isNaN(d.getTime())) return '';
    const dd = String(d.getUTCDate()).padStart(2,'0');
    const mm = String(d.getUTCMonth()+1).padStart(2,'0');
    const yyyy = d.getUTCFullYear();
    return dd + '/' + mm + '/' + yyyy;
  } else {
    return fecha;
  }
};

export const formatearFechaConGuionYYYYMMDD = (fecha) => {
  if (fecha) {
    let fechaAFormatear = new Date(fecha);
    let dd = String(fechaAFormatear.getDate()).padStart(2, "0");
    let mm = String(fechaAFormatear.getMonth() + 1).padStart(2, "0");
    let yyyy = fechaAFormatear.getFullYear();
    fechaAFormatear = yyyy + "-" + mm + "-" + dd;
    return fechaAFormatear;
  } else
    return fecha;
};

//SOLO FUNCIONA PARA EL FORMATO QUE LLEGA EN CALENDARIO => YYYY-MM-DDT00:00:00.000Z tipo String
export const formateoParaFechaStartCalendario = (fecha) => {
  if (fecha) {
    const yyyy = fecha.substring(0, 4)
    const mm = fecha.substring(5, 7)
    const dd = fecha.substring(8, 10)
    const fechaFormateada = `${yyyy}-${mm}-${dd}`

    return fechaFormateada
  }
}
// Si la fecha existe, devuelve el string ISO conservando la hora
export const formateoParaFechaStartCalendarioNew = (fecha) => {
  if (!fecha) return null;

  // Si ya es un string ISO con fecha y hora completa
  if (typeof fecha === 'string' && fecha.length >= 16) {
    // Retornamos hasta los minutos o segundos (ej: "2026-09-25T14:30:00")
    // Quitar la 'Z' al final evita que el navegador desfase la hora según la zona horaria
    return fecha.replace('Z', ''); 
  }

  return fecha;
};

export const formatearFechaDDMesYYYYHora = (fecha) => {
  const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril',
    'Mayo', 'Junio', ' Julio', 'Agosto',
    'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ]

  if (fecha) {
    const fechaArray = fecha.substring(0, 10).trim().split("-");
    const numeroMes = parseInt(fechaArray[1]) - 1;
    const hora = fecha.substring(11, 19).trim()
    const formatoFinal = fechaArray[2] + " " + meses[numeroMes] + " " + fechaArray[0] + " - " + hora;

    return formatoFinal;
  }
}

export const fechaSeparadorBarraDDMMYYYY = (fecha) => {
  if (!fecha) return fecha;

  // Si viene como ISO UTC: 2026-05-18T00:00:00.000Z
  if (typeof fecha === "string" && fecha.includes("T")) {
    const [soloFecha] = fecha.split("T");
    const [yyyy, mm, dd] = soloFecha.split("-");

    return `${dd}/${mm}/${yyyy}`;
  }

  // Fallback para otros formatos
  const fechaAFormatear = new Date(fecha);

  const dd = String(fechaAFormatear.getDate()).padStart(2, "0");
  const mm = String(fechaAFormatear.getMonth() + 1).padStart(2, "0");
  const yyyy = fechaAFormatear.getFullYear();

  return `${dd}/${mm}/${yyyy}`;
};

export const fechaSeparadorGuionDDMMYYYY = (fecha) => {
  //+1 dia y mes
  if (fecha) {
    let fechaAFormatear = new Date(fecha);
    let dd = String(fechaAFormatear.getDate() + 1).padStart(2, "0");
    let mm = String(fechaAFormatear.getMonth() + 1).padStart(2, "0");
    let yyyy = fechaAFormatear.getFullYear();
    fechaAFormatear = dd + "/" + mm + "/" + yyyy;
    return fechaAFormatear;
  } else
    return fecha;
};


export const formatearFechaSumarHora = (fecha, sumarHoras) => {
  //Recibe fecha en formato iso (2011-10-05T14:48:00.000Z) y un número para sumarHoras
  if (fecha) {
    let fechaAFormatear = new Date(fecha);

    const dd = String(fechaAFormatear.getDate()).padStart(2, "0");
    const mm = String(fechaAFormatear.getMonth() + 1).padStart(2, "0");
    const yyyy = fechaAFormatear.getFullYear();
    const fechaSplit = fecha.split("T");

    let HH = fechaSplit[1];
    HH = HH.split(":");

    const minutos = HH[1];

    HH = HH[0];

    fechaAFormatear = yyyy + "-" + mm + "-" + dd + "T" + (parseInt(HH) + sumarHoras) + ":" + minutos + ":00.000Z";

    return fechaAFormatear;
  } else {
    return fecha;
  }
};