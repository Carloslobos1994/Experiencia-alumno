// PRUEBA EN NAVEGADOR REAL (Chromium): cards responsive y contador del carrito en la barra del portal.
import 'bootstrap/dist/css/bootstrap.min.css';
import '../../styles/tema.css';
import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import MensualidadesView from './MensualidadesView';
import NavbarPrincipal from '../../components/organisms/NavbarPrincipal';
import { finanzasService, mensajesService } from '../../api/servicios';
import { renderConCarrito } from '../../test/utilidades';

vi.mock('../../api/servicios', () => ({
  finanzasService: { misCuotas: vi.fn(), misBoletas: vi.fn(), pagar: vi.fn() },
  mensajesService: { noLeidos: vi.fn() },
}));

const CUOTAS = [
  { id: 2, concepto: 'Mensualidad Noviembre 2026', categoriaNombre: 'Mensualidad', vencimiento: '2026-11-25', monto: 319000, estado: 'PENDIENTE' },
  { id: 3, concepto: 'Mensualidad Diciembre 2026', categoriaNombre: 'Mensualidad', vencimiento: '2026-12-25', monto: 319000, estado: 'PENDIENTE' },
];

const pantalla = () => (
  <>
    <NavbarPrincipal />
    <MensualidadesView />
  </>
);

/** Las dos tarjetas de cuotas pendientes (su posicion real en pantalla). */
async function tarjetas() {
  const region = await screen.findByRole('region', { name: 'Cuotas pendientes' });
  return within(region).getAllByRole('button', { name: 'Agregar al carrito' }).map((b) => b.closest('.card').getBoundingClientRect());
}

describe('Portal del alumno en Chromium', () => {
  beforeEach(() => {
    localStorage.clear();
    finanzasService.misCuotas.mockResolvedValue(CUOTAS);
    finanzasService.misBoletas.mockResolvedValue([]);
    mensajesService.noLeidos.mockResolvedValue({ noLeidos: 0 });
  });

  afterEach(async () => {
    await page.viewport(1280, 800);
  });

  it('en escritorio las cards de cuotas van lado a lado y en celular una debajo de otra', async () => {
    await page.viewport(1280, 800);
    const vista = renderConCarrito({ '/alumno/mensualidades': pantalla() }, { ruta: '/alumno/mensualidades' });
    const [a, b] = await tarjetas();
    expect(Math.round(a.top)).toBe(Math.round(b.top));
    expect(b.left).toBeGreaterThan(a.right - 1);
    vista.unmount();

    await page.viewport(375, 800);
    renderConCarrito({ '/alumno/mensualidades': pantalla() }, { ruta: '/alumno/mensualidades' });
    const [c, d] = await tarjetas();
    expect(d.top).toBeGreaterThanOrEqual(c.bottom - 1);
    expect(Math.round(c.left)).toBe(Math.round(d.left));
  });

  it('al agregar una cuota, el contador del carrito de la barra se actualiza', async () => {
    renderConCarrito({ '/alumno/mensualidades': pantalla() }, { ruta: '/alumno/mensualidades' });
    expect(await screen.findByLabelText('Carrito: 0 cuota(s)')).toBeVisible();
    const region = await screen.findByRole('region', { name: 'Cuotas pendientes' });
    await userEvent.click(within(region).getAllByRole('button', { name: 'Agregar al carrito' })[0]);
    await waitFor(() => expect(screen.getByLabelText('Carrito: 1 cuota(s)')).toBeVisible());
    await userEvent.click(within(region).getAllByRole('button', { name: 'Agregar al carrito' })[0]);
    await waitFor(() => expect(screen.getByLabelText('Carrito: 2 cuota(s)')).toBeVisible());
  });
});
