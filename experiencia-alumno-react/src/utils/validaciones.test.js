import * as mVal from './validaciones';
import { describe, expect, it } from 'vitest';
import { validarCorreoAlumno, validarCorreoInstitucional, validarNota, validarPassword } from './validaciones';

describe('utils/validaciones', () => {
  it('acepta correos institucionales de alumnos, profesores y administración', () => {
    expect(validarCorreoInstitucional('carlos@duocuc.cl')).toBe(true);
    expect(validarCorreoInstitucional('mario@profesorduocuc.cl')).toBe(true);
    expect(validarCorreoInstitucional('dusty@profesorduocuc.cl')).toBe(true);
    expect(validarCorreoInstitucional(' MariaFinanzas@AdminDuocUC.cl ')).toBe(true);
  });

  it('rechaza correos externos o mal formados', () => {
    expect(validarCorreoInstitucional('correo@gmail.com')).toBe(false);
    expect(validarCorreoInstitucional('@duocuc.cl')).toBe(false);
    expect(validarCorreoInstitucional('a@b@duocuc.cl')).toBe(false);
    expect(validarCorreoInstitucional(undefined)).toBe(false);
  });

  it('valida el correo institucional de alumno (@duocuc.cl)', () => {
    expect(validarCorreoAlumno('carlos@duocuc.cl')).toBe(true);
    expect(validarCorreoAlumno('carlos@gmail.com')).toBe(false);
    expect(validarCorreoAlumno(null)).toBe(false);
  });

  it('exige contraseñas de al menos 8 caracteres', () => {
    expect(validarPassword('Duoc2026!')).toBe(true);
    expect(validarPassword('corta')).toBe(false);
    expect(validarPassword(undefined)).toBe(false);
  });

  it('valida notas entre 1.0 y 7.0', () => {
    expect(validarNota('6.5')).toBe(true);
    expect(validarNota(1)).toBe(true);
    expect(validarNota(7)).toBe(true);
    expect(validarNota('7.1')).toBe(false);
    expect(validarNota('0.9')).toBe(false);
    expect(validarNota('abc')).toBe(false);
    expect(validarNota('')).toBe(false);
    expect(validarNota(null)).toBe(false);
  });
});

describe('utils/validaciones - RUT y correo de contacto', () => {
  it('limpiarRut quita puntos, guion y espacios y deja la K en mayúscula', async () => {
    const { limpiarRut } = await import('./validaciones');
    expect(limpiarRut('12.345.678-5')).toBe('123456785');
    expect(limpiarRut(' 19.011.022-k ')).toBe('19011022K');
    expect(limpiarRut(null)).toBe('');
  });

  it('calcularDigitoVerificador usa el módulo 11 (incluye los casos 0 y K)', async () => {
    const { calcularDigitoVerificador } = await import('./validaciones');
    expect(calcularDigitoVerificador('12345678')).toBe('5');
    expect(calcularDigitoVerificador('11111111')).toBe('1');
    expect(calcularDigitoVerificador('6')).toBe('K');
    expect(calcularDigitoVerificador('14')).toBe('0');
  });

  it('validarRut acepta RUT con o sin formato y rechaza dígito o largo incorrecto', async () => {
    const { validarRut } = await import('./validaciones');
    expect(validarRut('12.345.678-5')).toBe(true);
    expect(validarRut('123456785')).toBe(true);
    expect(validarRut('20.123.456-5')).toBe(true);
    expect(validarRut('12.345.678-9')).toBe(false);
    expect(validarRut('1-9')).toBe(false);
    expect(validarRut('12.345.678-X')).toBe(false);
    expect(validarRut('')).toBe(false);
  });

  it('validarCorreoContacto acepta dominios Duoc UC y Gmail', async () => {
    const { validarCorreoContacto } = await import('./validaciones');
    expect(validarCorreoContacto('alumno@duocuc.cl')).toBe(true);
    expect(validarCorreoContacto('persona@gmail.com')).toBe(true);
    expect(validarCorreoContacto('persona@yahoo.com')).toBe(false);
    expect(validarCorreoContacto('sin arroba')).toBe(false);
    expect(validarCorreoContacto('con espacio @gmail.com')).toBe(false);
    expect(validarCorreoContacto(undefined)).toBe(false);
  });
});

describe('utils/validaciones - RUT sin dígito y correo por rol', () => {

  it('rutCompleto calcula el dígito y rellena con 0 si es menor a 10 millones', () => {
    expect(mVal.rutCompleto('10888999')).toBe('10.888.999-3');
    expect(mVal.rutCompleto('10.888.999')).toBe('10.888.999-3');
    expect(mVal.rutCompleto('1088899')).toBe('01.088.899-9');
    expect(mVal.rutCompleto('01088899')).toBe('01.088.899-9');
    expect(mVal.rutCompleto('12345')).toBeNull();
    expect(mVal.rutCompleto('1088899-9')).toBeNull();
    expect(mVal.rutCompleto('')).toBeNull();
  });

  it('cuerpoDesdeRut obtiene los números de un RUT guardado', () => {
    expect(mVal.cuerpoDesdeRut('11.111.111-1')).toBe('11111111');
    expect(mVal.cuerpoDesdeRut('01.088.899-9')).toBe('1088899');
    expect(mVal.cuerpoDesdeRut('10888999')).toBe('1088899');
    expect(mVal.cuerpoDesdeRut('')).toBe('');
    expect(mVal.cuerpoDesdeRut(null)).toBe('');
  });

  it('correoSugerido usa el primer nombre sin tildes y el dominio del rol', () => {
    expect(mVal.correoSugerido('Carlos Iván Lobos', 'ALUMNO')).toBe('carlos@duocuc.cl');
    expect(mVal.correoSugerido('María José', 'ADMIN')).toBe('maria@adminduocuc.cl');
    expect(mVal.correoSugerido('Ñandú Pérez', 'PROFESOR')).toBe('nandu@profesorduocuc.cl');
    expect(mVal.correoSugerido('', 'ALUMNO')).toBe('');
    expect(mVal.correoSugerido('Pedro', 'OTRO')).toBe('');
    expect(mVal.primerNombre(null)).toBe('');
  });

  it('correoCorrespondeARol compara el dominio con el rol', () => {
    expect(mVal.correoCorrespondeARol('mario@profesorduocuc.cl', 'PROFESOR')).toBe(true);
    expect(mVal.correoCorrespondeARol('mario@duocuc.cl', 'PROFESOR')).toBe(false);
    expect(mVal.correoCorrespondeARol('x@duocuc.cl', 'OTRO')).toBe(false);
    expect(mVal.correoCorrespondeARol(null, 'ALUMNO')).toBe(false);
  });

  it('el dominio antiguo profesor.duocuc.cl ya no es institucional', () => {
    expect(mVal.validarCorreoInstitucional('du.tessini@profesor.duocuc.cl')).toBe(false);
  });
});
