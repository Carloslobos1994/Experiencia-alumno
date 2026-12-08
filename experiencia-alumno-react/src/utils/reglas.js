// src/utils/reglas.js
// Reglas reutilizables para validar formularios en tiempo real.
// Cada regla es una funcion (valor, todosLosValores) => mensaje de error | null.
// validarCampos aplica las reglas de cada campo y devuelve solo los campos con error.
import {
  DOMINIO_POR_ROL, correoCorrespondeARol, validarCorreoContacto, validarCorreoInstitucional, validarCuerpoRut, validarRut,
} from './validaciones';

const vacio = (valor) => valor === undefined || valor === null || String(valor).trim() === '';

export const requerido = (mensaje = 'Este campo es obligatorio') => (valor) => (vacio(valor) ? mensaje : null);

export const largoMaximo = (maximo) => (valor) =>
  !vacio(valor) && String(valor).length > maximo ? `Máximo ${maximo} caracteres` : null;

export const largoMinimo = (minimo) => (valor) =>
  !vacio(valor) && String(valor).trim().length < minimo ? `Mínimo ${minimo} caracteres` : null;

/** Nombre de persona: solo letras (con tildes y ñ), espacios, apóstrofo y guion. */
const PATRON_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]+$/;
export const soloLetras = () => (valor) =>
  !vacio(valor) && !PATRON_NOMBRE.test(String(valor).trim()) ? 'Usa solo letras y espacios (sin números ni símbolos)' : null;

export const correoInstitucional = () => (valor) =>
  !vacio(valor) && !validarCorreoInstitucional(valor)
    ? 'Usa un correo institucional (@duocuc.cl, @profesorduocuc.cl o @adminduocuc.cl)'
    : null;

export const correoContacto = () => (valor) =>
  !vacio(valor) && !validarCorreoContacto(valor) ? 'Dominio no permitido: usa tu correo Duoc UC o Gmail' : null;

export const rutValido = () => (valor) =>
  !vacio(valor) && !validarRut(valor) ? 'RUT inválido: revisa el dígito verificador (ej: 12.345.678-5)' : null;

/** RUT sin digito verificador: 7 u 8 numeros (se aceptan puntos). */
export const cuerpoRutValido = () => (valor) =>
  !vacio(valor) && !validarCuerpoRut(valor) ? 'Ingresa solo los 7 u 8 números del RUT, sin dígito verificador' : null;

/** El dominio del correo debe ser el del rol elegido (usa el valor "rol" del mismo formulario). */
export const correoSegunRol = () => (valor, valores = {}) =>
  !vacio(valor) && valores.rol && !correoCorrespondeARol(valor, valores.rol)
    ? `Para este rol el correo debe terminar en @${DOMINIO_POR_ROL[valores.rol]}`
    : null;

export const numeroEntre = (minimo, maximo, mensaje) => (valor) => {
  if (vacio(valor)) {
    return null;
  }
  const numero = Number(valor);
  return Number.isNaN(numero) || numero < minimo || numero > maximo ? mensaje ?? `Debe estar entre ${minimo} y ${maximo}` : null;
};

export const marcado = (mensaje = 'Debes aceptar para continuar') => (valor) => (valor === true ? null : mensaje);

/** Aplica las reglas de cada campo y devuelve { campo: primerMensaje } solo para los campos con error. */
export function validarCampos(valores, reglasPorCampo) {
  const errores = {};
  for (const [campo, reglas] of Object.entries(reglasPorCampo)) {
    for (const regla of reglas) {
      const mensaje = regla(valores[campo], valores);
      if (mensaje) {
        errores[campo] = mensaje;
        break;
      }
    }
  }
  return errores;
}
