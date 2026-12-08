import * as mReg from './reglas';
import { describe, expect, it } from 'vitest';
import {
  correoContacto, correoInstitucional, largoMaximo, largoMinimo, marcado, numeroEntre, requerido, rutValido, validarCampos,
} from './reglas';

describe('utils/reglas - reglas de validación de formularios', () => {
  it('requerido rechaza vacío, null y solo espacios, y acepta texto', () => {
    const regla = requerido('Obligatorio');
    expect(regla('')).toBe('Obligatorio');
    expect(regla('   ')).toBe('Obligatorio');
    expect(regla(null)).toBe('Obligatorio');
    expect(regla(undefined)).toBe('Obligatorio');
    expect(regla('Carlos')).toBeNull();
    expect(requerido()('')).toBe('Este campo es obligatorio');
  });

  it('largoMaximo y largoMinimo solo validan cuando hay texto', () => {
    expect(largoMaximo(5)('123456')).toBe('Máximo 5 caracteres');
    expect(largoMaximo(5)('12345')).toBeNull();
    expect(largoMaximo(5)('')).toBeNull();
    expect(largoMinimo(3)('ab')).toBe('Mínimo 3 caracteres');
    expect(largoMinimo(3)('abc')).toBeNull();
    expect(largoMinimo(3)('')).toBeNull();
  });

  it('correoInstitucional y correoContacto revisan el dominio', () => {
    expect(correoInstitucional()('carlos@gmail.com')).toMatch(/correo institucional/i);
    expect(correoInstitucional()('carlos@duocuc.cl')).toBeNull();
    expect(correoInstitucional()('')).toBeNull();
    expect(correoContacto()('persona@gmail.com')).toBeNull();
    expect(correoContacto()('persona@hotmail.com')).toMatch(/duoc uc o gmail/i);
    expect(correoContacto()('')).toBeNull();
  });

  it('rutValido revisa el dígito verificador', () => {
    expect(rutValido()('12.345.678-5')).toBeNull();
    expect(rutValido()('12.345.678-9')).toMatch(/rut inválido/i);
    expect(rutValido()('')).toBeNull();
  });

  it('numeroEntre valida rangos y acepta mensaje propio', () => {
    expect(numeroEntre(1, 7)('8')).toBe('Debe estar entre 1 y 7');
    expect(numeroEntre(1, 7)('abc')).toBe('Debe estar entre 1 y 7');
    expect(numeroEntre(1, 7, 'Nota inválida')('0')).toBe('Nota inválida');
    expect(numeroEntre(1, 7)('6.5')).toBeNull();
    expect(numeroEntre(1, 7)('')).toBeNull();
  });

  it('marcado exige que la casilla esté marcada', () => {
    expect(marcado()(false)).toBe('Debes aceptar para continuar');
    expect(marcado('Acepta')(undefined)).toBe('Acepta');
    expect(marcado()(true)).toBeNull();
  });

  it('validarCampos devuelve solo el primer error de cada campo con problemas', () => {
    const errores = validarCampos(
      { nombre: '', correo: 'x@gmail.com', mensaje: 'Hola, necesito ayuda' },
      { nombre: [requerido('Falta nombre'), largoMinimo(3)], correo: [requerido(), correoInstitucional()], mensaje: [requerido()] },
    );
    expect(errores).toEqual({ nombre: 'Falta nombre', correo: expect.stringMatching(/institucional/) });
  });

  it('las reglas reciben todos los valores para comparar campos', () => {
    const igualA = (otro) => (valor, valores) => (valor !== valores[otro] ? 'No coinciden' : null);
    expect(validarCampos({ clave: 'a', repetir: 'b' }, { repetir: [igualA('clave')] })).toEqual({ repetir: 'No coinciden' });
  });
});

describe('utils/reglas - RUT sin dígito y correo según rol', () => {
  it('cuerpoRutValido y correoSegunRol', () => {
    expect(mReg.cuerpoRutValido()('10888999')).toBeNull();
    expect(mReg.cuerpoRutValido()('')).toBeNull();
    expect(mReg.cuerpoRutValido()('10888999-3')).toMatch(/7 u 8 números/);
    expect(mReg.correoSegunRol()('a@duocuc.cl', { rol: 'ALUMNO' })).toBeNull();
    expect(mReg.correoSegunRol()('a@duocuc.cl', { rol: 'ADMIN' })).toBe('Para este rol el correo debe terminar en @adminduocuc.cl');
    expect(mReg.correoSegunRol()('a@duocuc.cl')).toBeNull();
    expect(mReg.correoSegunRol()('', { rol: 'ADMIN' })).toBeNull();
  });
});

describe('utils/reglas - nombre de persona', () => {
  it('soloLetras acepta nombres con tildes, ñ, apóstrofo y guion, y rechaza números o correos', () => {
    expect(mReg.soloLetras()('Pedro Rojas')).toBeNull();
    expect(mReg.soloLetras()("María José Núñez-O'Ryan")).toBeNull();
    expect(mReg.soloLetras()('')).toBeNull();
    expect(mReg.soloLetras()('pedro@duocuc.cl')).toBe('Usa solo letras y espacios (sin números ni símbolos)');
    expect(mReg.soloLetras()('Pedro 2')).toMatch(/solo letras/);
  });
});
