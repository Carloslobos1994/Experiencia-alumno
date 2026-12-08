// src/utils/validaciones.js
// Validaciones del lado del cliente: dan respuesta inmediata al usuario.
// El backend vuelve a validar todo (nunca se confia solo en el navegador).

// Dominios institucionales permitidos para iniciar sesion
export const DOMINIOS_INSTITUCIONALES = [
  'duocuc.cl',
  'profesorduocuc.cl',
  'adminduocuc.cl',
];

// Cada rol tiene su propio dominio: primernombre@<dominio>
export const DOMINIO_POR_ROL = {
  ALUMNO: 'duocuc.cl',
  PROFESOR: 'profesorduocuc.cl',
  ADMIN: 'adminduocuc.cl',
};

/** "Carlos Iván Lobos" -> "carlos" (minúsculas, sin tildes ni símbolos). */
export function primerNombre(nombreCompleto) {
  const primero = (nombreCompleto ?? '').trim().split(/\s+/)[0] ?? '';
  return primero
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
}

/** Correo sugerido segun nombre y rol: "Pedro Soto" + PROFESOR -> "pedro@profesorduocuc.cl". */
export function correoSugerido(nombreCompleto, rol) {
  const nombre = primerNombre(nombreCompleto);
  const dominio = DOMINIO_POR_ROL[rol];
  return nombre && dominio ? `${nombre}@${dominio}` : '';
}

/** true si el dominio del correo es el que corresponde al rol. */
export function correoCorrespondeARol(correo, rol) {
  const dominio = (correo ?? '').trim().toLowerCase().split('@')[1];
  return Boolean(DOMINIO_POR_ROL[rol]) && dominio === DOMINIO_POR_ROL[rol];
}

export function validarCorreoInstitucional(correo) {
  const limpio = (correo ?? '').trim().toLowerCase();
  const partes = limpio.split('@');
  return partes.length === 2 && partes[0].length > 0 && DOMINIOS_INSTITUCIONALES.includes(partes[1]);
}

// Valida el correo institucional de alumno (@duocuc.cl)
export function validarCorreoAlumno(correo) {
  return (correo ?? '').trim().toLowerCase().endsWith('@duocuc.cl');
}

export function validarPassword(password) {
  return typeof password === 'string' && password.length >= 8;
}

/** Nota chilena valida: numero entre 1.0 y 7.0 */
export function validarNota(valor) {
  if (valor === '' || valor === null || valor === undefined) {
    return false;
  }
  const numero = Number(valor);
  return !Number.isNaN(numero) && numero >= 1 && numero <= 7;
}

// ---------------------------------------------------------------------------
// RUT chileno: se acepta con o sin puntos y guion (12.345.678-5 o 123456785).
// El ultimo caracter es el digito verificador y se calcula con el modulo 11.
// ---------------------------------------------------------------------------

/** Quita puntos, guion y espacios; deja el digito verificador en mayuscula. */
export function limpiarRut(rut) {
  return (rut ?? '').toString().replace(/[.\-\s]/g, '').toUpperCase();
}

/** Calcula el digito verificador (0-9 o K) de un cuerpo de RUT numerico. */
export function calcularDigitoVerificador(cuerpo) {
  let suma = 0;
  let multiplicador = 2;
  for (const digito of cuerpo.split('').reverse()) {
    suma += Number(digito) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resto = 11 - (suma % 11);
  if (resto === 11) {
    return '0';
  }
  return resto === 10 ? 'K' : String(resto);
}

/** true si el RUT tiene entre 7 y 9 caracteres (sin puntos ni guion) y su digito verificador es correcto. */
export function validarRut(rut) {
  const limpio = limpiarRut(rut);
  if (!/^\d{6,8}[\dK]$/.test(limpio)) {
    return false;
  }
  return calcularDigitoVerificador(limpio.slice(0, -1)) === limpio.slice(-1);
}

/** Correo para el formulario de contacto: dominios institucionales o Gmail. */
export const DOMINIOS_CONTACTO = [...DOMINIOS_INSTITUCIONALES, 'gmail.com'];

export function validarCorreoContacto(correo) {
  const limpio = (correo ?? '').trim().toLowerCase();
  const partes = limpio.split('@');
  return partes.length === 2 && /^[^\s@]+$/.test(partes[0]) && DOMINIOS_CONTACTO.includes(partes[1]);
}

// ---------------------------------------------------------------------------
// RUT ingresado SIN digito verificador: el sistema calcula el digito y
// completa con 0 a la izquierda para que siempre tenga 8 numeros + digito.
//   "10888999"  -> "10.888.999-3"
//   "1088899"   -> "01.088.899-9"
// ---------------------------------------------------------------------------

/** Deja solo los numeros y quita los ceros a la izquierda. */
export function cuerpoRut(texto) {
  return (texto ?? '').toString().replace(/\D/g, '').replace(/^0+/, '');
}

/** true si el cuerpo (sin digito) tiene 7 u 8 numeros reales. */
export function validarCuerpoRut(texto) {
  const original = (texto ?? '').toString().trim();
  if (!/^[\d.\s]+$/.test(original)) {
    return false;
  }
  const cuerpo = cuerpoRut(original);
  return cuerpo.length >= 7 && cuerpo.length <= 8;
}

/** Cuerpo valido -> RUT completo con puntos, 0 a la izquierda y digito: "01.088.899-9". null si no es valido. */
export function rutCompleto(texto) {
  if (!validarCuerpoRut(texto)) {
    return null;
  }
  const cuerpo = cuerpoRut(texto).padStart(8, '0');
  const conPuntos = `${cuerpo.slice(0, 2)}.${cuerpo.slice(2, 5)}.${cuerpo.slice(5)}`;
  return `${conPuntos}-${calcularDigitoVerificador(cuerpo)}`;
}

/** RUT guardado ("10.888.999-3" o antiguo "10888999") -> solo el cuerpo, para editarlo. */
export function cuerpoDesdeRut(rutGuardado) {
  const texto = (rutGuardado ?? '').toString().trim();
  if (!texto) {
    return '';
  }
  const sinDigito = texto.includes('-') ? texto.split('-')[0] : texto.slice(0, -1);
  return cuerpoRut(sinDigito);
}
