import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLAVE_CONTACTOS, guardarContacto, guardarLista, leerLista } from './almacenamiento';

describe('utils/almacenamiento - localStorage seguro', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('guarda y lee una lista', () => {
    expect(guardarLista('prueba', [1, 2])).toBe(true);
    expect(leerLista('prueba')).toEqual([1, 2]);
  });

  it('devuelve una lista vacía si no hay datos, si el JSON está dañado o si no es un arreglo', () => {
    expect(leerLista('no-existe')).toEqual([]);
    localStorage.setItem('danado', '{no es json');
    expect(leerLista('danado')).toEqual([]);
    localStorage.setItem('objeto', '{"a":1}');
    expect(leerLista('objeto')).toEqual([]);
  });

  it('si el navegador bloquea localStorage, guardarLista devuelve false sin romper la app', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(guardarLista('x', [1])).toBe(false);
  });

  it('guardarContacto agrega un número de seguimiento correlativo y la fecha', () => {
    const fecha = new Date('2026-12-06T10:00:00Z');
    const primero = guardarContacto({ nombre: 'Carlos' }, fecha);
    const segundo = guardarContacto({ nombre: 'Angelo' }, fecha);
    expect(primero).toEqual({ nombre: 'Carlos', numero: 'C-0001', fecha: '2026-12-06T10:00:00.000Z' });
    expect(segundo.numero).toBe('C-0002');
    expect(leerLista(CLAVE_CONTACTOS)).toHaveLength(2);
  });
});
