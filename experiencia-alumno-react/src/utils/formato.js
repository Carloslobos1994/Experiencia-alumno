// src/utils/formato.js
// Formatos chilenos para montos, fechas y notas.

export function formatearPesos(valor) {
  const numero = Number(valor ?? 0);
  return '$' + numero.toLocaleString('es-CL');
}

/** "2026-11-26" -> "26-11-2026" (sin pasar por Date para evitar desfases de zona horaria). */
export function formatearFecha(fechaIso) {
  if (!fechaIso) {
    return '—';
  }
  const [anio, mes, dia] = fechaIso.slice(0, 10).split('-');
  return `${dia}-${mes}-${anio}`;
}

/** "2026-11-24T12:47:37.5" -> "24-11-2026 12:47" */
export function formatearFechaHora(fechaHoraIso) {
  if (!fechaHoraIso) {
    return '—';
  }
  return `${formatearFecha(fechaHoraIso)} ${fechaHoraIso.slice(11, 16)}`;
}

export function formatearNota(valor) {
  if (valor === null || valor === undefined || valor === '') {
    return '—';
  }
  return Number(valor).toFixed(1);
}

/** En Chile la nota aprobatoria es 4.0: azul si aprueba, rojo si reprueba. */
export function claseNota(valor) {
  if (valor === null || valor === undefined) {
    return 'text-muted';
  }
  return Number(valor) >= 4 ? 'text-primary fw-bold' : 'text-danger fw-bold';
}

/** Dias que faltan desde hoy hasta la fecha (negativo si ya paso). */
export function diasRestantes(fechaIso, hoy = new Date()) {
  const [anio, mes, dia] = fechaIso.slice(0, 10).split('-').map(Number);
  const objetivo = Date.UTC(anio, mes - 1, dia);
  const base = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.round((objetivo - base) / 86400000);
}

export function iniciales(nombre) {
  if (!nombre) {
    return '?';
  }
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');
}

/** 135000 -> "135.000" (para mostrar un monto mientras se escribe, sin el signo $). */
export function formatearMiles(valor) {
  if (valor === '' || valor === null || valor === undefined) {
    return '';
  }
  return Number(valor).toLocaleString('es-CL', { maximumFractionDigits: 0 });
}

/** "135.000" o "$135.000" -> 135000. Los puntos son separadores de miles (formato chileno). */
export function parsearMonto(texto) {
  const digitos = (texto ?? '').toString().replace(/\D/g, '');
  return digitos === '' ? '' : Number(digitos);
}

/** Monto valido para una cuota: entre $1.000 y $10.000.000. */
export const MONTO_MINIMO = 1000;
export const MONTO_MAXIMO = 10000000;
export function errorMonto(monto) {
  if (monto === '' || monto === null || monto === undefined) {
    return 'Ingresa el monto';
  }
  if (monto < MONTO_MINIMO || monto > MONTO_MAXIMO) {
    return `El monto debe estar entre ${formatearPesos(MONTO_MINIMO)} y ${formatearPesos(MONTO_MAXIMO)}`;
  }
  return null;
}
