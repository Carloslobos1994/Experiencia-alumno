import * as mFmt from './formato';
import { describe, expect, it } from 'vitest';
import {
  claseNota,
  diasRestantes,
  formatearFecha,
  formatearFechaHora,
  formatearNota,
  formatearPesos,
  iniciales,
} from './formato';

describe('utils/formato', () => {
  it('formatea montos en pesos chilenos', () => {
    expect(formatearPesos(319000)).toBe('$319.000');
    expect(formatearPesos(null)).toBe('$0');
  });

  it('formatea fechas ISO al formato chileno', () => {
    expect(formatearFecha('2026-11-26')).toBe('26-11-2026');
    expect(formatearFecha(null)).toBe('—');
    expect(formatearFechaHora('2026-11-24T12:47:37.5')).toBe('24-11-2026 12:47');
    expect(formatearFechaHora(undefined)).toBe('—');
  });

  it('formatea notas con un decimal', () => {
    expect(formatearNota(6.5)).toBe('6.5');
    expect(formatearNota(7)).toBe('7.0');
    expect(formatearNota(null)).toBe('—');
    expect(formatearNota('')).toBe('—');
  });

  it('colorea la nota: azul aprobada, roja reprobada', () => {
    expect(claseNota(4.0)).toContain('text-primary');
    expect(claseNota(3.9)).toContain('text-danger');
    expect(claseNota(null)).toBe('text-muted');
  });

  it('calcula los días restantes', () => {
    const hoy = new Date(2026, 10, 24);
    expect(diasRestantes('2026-11-26', hoy)).toBe(2);
    expect(diasRestantes('2026-11-24', hoy)).toBe(0);
    expect(diasRestantes('2026-11-20', hoy)).toBe(-4);
  });

  it('obtiene las iniciales del nombre', () => {
    expect(iniciales('Carlos Iván Lobos')).toBe('CI');
    expect(iniciales('')).toBe('?');
  });
});

describe('utils/formato - montos en formato chileno', () => {

  it('formatearMiles y parsearMonto: "135.000" es 135000, no 135', () => {
    expect(mFmt.formatearMiles(135000)).toBe('135.000');
    expect(mFmt.formatearMiles('')).toBe('');
    expect(mFmt.formatearMiles(null)).toBe('');
    expect(mFmt.parsearMonto('135.000')).toBe(135000);
    expect(mFmt.parsearMonto('$319.000')).toBe(319000);
    expect(mFmt.parsearMonto('')).toBe('');
    expect(mFmt.parsearMonto(undefined)).toBe('');
  });

  it('errorMonto exige un monto entre $1.000 y $10.000.000', () => {
    expect(mFmt.errorMonto('')).toBe('Ingresa el monto');
    expect(mFmt.errorMonto(135)).toMatch(/entre \$1\.000 y \$10\.000\.000/);
    expect(mFmt.errorMonto(20000000)).toMatch(/entre/);
    expect(mFmt.errorMonto(319000)).toBeNull();
  });
});
