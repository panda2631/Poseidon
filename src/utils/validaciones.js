/* eslint-disable no-empty */
// RUT
export function tipeoRutSinPuntos(e) {
  // Valida que solo se puedan tipear números, guión y letra K
  const inputRut = e.key;
  if (
    parseInt(inputRut) <= 9 ||
    parseInt(inputRut) >= 0 ||
    inputRut === 'k' ||
    inputRut === 'K' ||
    inputRut === '-'
  ) {
  } else {
    e.preventDefault();
  }
}

export function formatearRut(rut, tipoFormato) {
  // Devuelve 2 tipos de formato. A) GUION = 12345678-9 / undefined = B)12.345.678-9
  if (!rut) return;
  const actual = rut.replace(/^0+/, '');
  if (actual !== '' && actual.length > 1) {
    const sinPuntos = actual.replace(/\./g, '');
    const actualLimpio = sinPuntos.replace(/-/g, '');
    const inicio = actualLimpio.substring(0, actualLimpio.length - 1);
    let rutPuntos = '';
    let i = 0;
    let j = 1;
    if (tipoFormato === 'GUION') {
      for (i = inicio.length - 1; i >= 0; i--) {
        const letra = inicio.charAt(i);
        rutPuntos = letra + rutPuntos;
        if (j % 3 === 0 && j <= inicio.length - 1) {
          rutPuntos = '' + rutPuntos;
        }
        j++;
      }
      const dv = actualLimpio.substring(actualLimpio.length - 1);
      rutPuntos = rutPuntos + '-' + dv;
    } else {
      for (i = inicio.length - 1; i >= 0; i--) {
        const letra = inicio.charAt(i);
        rutPuntos = letra + rutPuntos;
        if (j % 3 === 0 && j <= inicio.length - 1) {
          rutPuntos = '.' + rutPuntos;
        }
        j++;
      }
      const dv = actualLimpio.substring(actualLimpio.length - 1);
      rutPuntos = rutPuntos + '-' + dv;
    }
    return rutPuntos;
  }
}

// INPUT NULL, UNDEFINED, VACIOS
export function checkIsNotEmpty(value) {
  if (value === undefined || !value) return false;
  const objetoSinEspacios = value.toString().trim().length;
  if (objetoSinEspacios < 1) {
    return false;
  }
  return true;
}

// NUMERICOS
export function formatearValorEnMiles(value) {
  // Valida solo numeros y formatea en miles 1.000.000 ----> Deja un CERO demás al final ?_?
  let num = value.replace(/\./g, '');
  if (!isNaN(num)) {
    num = num
      .toString()
      .split('')
      .reverse()
      .join('')
      .replace(/(?=\d*\.?)(\d{3})/g, '$1.');
    num = num.split('').reverse().join('').replace(/^[.]/, '');
    return num;
  } else {
    return value.replace(/[^\d.]*/g, '');
  }
}

export function tipeoSoloNumero(e) {
  // Solo permite el ingreso de números.
  const inputNumero = e.key;
  if (parseInt(inputNumero) <= 9 || parseInt(inputNumero) >= 0) {
  } else {
    e.preventDefault();
  }
}


export function validaEmail(correo) {
  const regEx = /^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;
  if (!regEx.test(correo)) return false; else return true;
};

export const addCommas = num => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
export const removeNonNumeric = num => {
  return num.toString().replace(/[^0-9]/g, "")
};

export const removeLeadingZeros = num => {
  let result = num.toString();
  while (result[0] === '0') {
    result = result.substring(1);
  }
  return result;
}

export const esAlfanumerico = string => {
  //Retorna falso si el string no contiene letras o numeros
  const patron = /^[A-Za-z0-9 -]*$/
  return patron.test(string)
}

export const validAlfanumerico = num => {
  return num.toString().replace(/[^a-zA-Z0-9-_\s-]/g, "")
};

export const Fn = {
  // Valida el rut con su cadena completa "XXXXXXXX-X"
  validaRut: function (rutCompleto) {
    if (!rutCompleto) return false;
    if (rutCompleto.length < 6) return false;
    if (!/^[0-9]+[-|‐]{1}[0-9kK]{1}$/.test(rutCompleto)) return false;
    var tmp = rutCompleto.split("-");
    var digv = tmp[1];
    var rut = tmp[0];
    if (digv == "K") digv = "k";
    return Fn.dv(rut) == digv;
  },
  dv: function (T) {
    var M = 0,
      S = 1;
    for (; T; T = Math.floor(T / 10)) S = (S + (T % 10) * (9 - (M++ % 6))) % 11;
    return S ? S - 1 : "k";
  },
};

export const formateaRut = (rut, tipoFormato) => {
  if (!rut) return;
  var actual = rut.replace(/^0+/, "");
  if (actual !== "" && actual.length > 1) {
    var sinPuntos = actual.replace(/\./g, "");
    var actualLimpio = sinPuntos.replace(/-/g, "");
    var inicio = actualLimpio.substring(0, actualLimpio.length - 1);
    var rutPuntos = "";
    var i = 0;
    var j = 1;
    if (tipoFormato === "GUION") {
      for (i = inicio.length - 1; i >= 0; i--) {
        let letra = inicio.charAt(i);
        rutPuntos = letra + rutPuntos;
        if (j % 3 === 0 && j <= inicio.length - 1) {
          rutPuntos = "" + rutPuntos;
        }
        j++;
      }
      let dv = actualLimpio.substring(actualLimpio.length - 1);
      rutPuntos = rutPuntos + "-" + dv;
    } else {
      for (i = inicio.length - 1; i >= 0; i--) {
        let letra = inicio.charAt(i);
        rutPuntos = letra + rutPuntos;
        if (j % 3 === 0 && j <= inicio.length - 1) {
          rutPuntos = "." + rutPuntos;
        }
        j++;
      }
      let dv = actualLimpio.substring(actualLimpio.length - 1);
      rutPuntos = rutPuntos + "-" + dv;
    }
  }
  return rutPuntos;
};

export function tipeoRut(e) {
  let inputRut = e.key;
  if (
    parseInt(inputRut) <= 9 ||
    parseInt(inputRut) >= 0 ||
    inputRut === "k" ||
    inputRut === "K"
  ) {
  } else {
    e.preventDefault();
  }
}

