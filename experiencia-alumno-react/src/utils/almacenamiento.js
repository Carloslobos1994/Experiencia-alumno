// src/utils/almacenamiento.js
// Lectura y escritura segura en localStorage (si el navegador lo bloquea, la app sigue funcionando).
// localStorage persiste aunque se cierre el navegador: se usa para el carrito y los mensajes de contacto.
// La sesion (tokens JWT) NO se guarda aqui, sino en sessionStorage (ver utils/sesion.js).

export function leerLista(clave) {
  try {
    const crudo = localStorage.getItem(clave);
    const lista = crudo ? JSON.parse(crudo) : [];
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

export function guardarLista(clave, lista) {
  try {
    localStorage.setItem(clave, JSON.stringify(lista));
    return true;
  } catch {
    return false;
  }
}

export const CLAVE_CONTACTOS = 'experiencia-alumno-contactos';

/** Guarda un mensaje de contacto con un numero de seguimiento y la fecha de envio. */
export function guardarContacto(datos, ahora = new Date()) {
  const lista = leerLista(CLAVE_CONTACTOS);
  const contacto = { ...datos, numero: `C-${String(lista.length + 1).padStart(4, '0')}`, fecha: ahora.toISOString() };
  guardarLista(CLAVE_CONTACTOS, [...lista, contacto]);
  return contacto;
}
