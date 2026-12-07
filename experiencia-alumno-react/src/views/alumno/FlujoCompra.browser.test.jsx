// PRUEBA EN NAVEGADOR REAL (Chromium): flujo completo de compra del alumno.
// Mensualidades -> agregar al carrito -> Ir a pagar -> elegir medio -> Confirmar -> boleta.
// El carrito se guarda en el localStorage real de Chromium y sobrevive a una "recarga".
// Solo se simula el backend (finanzasService); todo lo demás es el código real.
import 'bootstrap/dist/css/bootstrap.min.css';
import '../../styles/tema.css';
import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import MensualidadesView from './MensualidadesView';
import CarritoView from './CarritoView';
import PagoResultadoView from './PagoResultadoView';
import { finanzasService } from '../../api/servicios';
import { claveCarrito } from '../../context/CarritoProvider';
import { ALUMNO, renderConCarrito } from '../../test/utilidades';

vi.mock('../../api/servicios', () => ({
  finanzasService: { misCuotas: vi.fn(), misBoletas: vi.fn(), pagar: vi.fn() },
}));

const CUOTAS = [
  { id: 2, concepto: 'Mensualidad Noviembre 2026', categoriaNombre: 'Mensualidad', vencimiento: '2026-11-25', monto: 319000, estado: 'PENDIENTE' },
  { id: 3, concepto: 'Mensualidad Diciembre 2026', categoriaNombre: 'Mensualidad', vencimiento: '2026-12-25', monto: 319000, estado: 'PENDIENTE' },
];
const BOLETA = {
  id: 7, numero: 'B-000007', fecha: '2026-12-06T12:00:00', medioPago: 'WEBPAY', total: 319000,
  detalles: [{ cuotaId: 2, concepto: 'Mensualidad Noviembre 2026', monto: 319000 }],
};

const RUTAS = {
  '/alumno/mensualidades': <MensualidadesView />,
  '/alumno/carrito': <CarritoView />,
  '/alumno/pago/:resultado': <PagoResultadoView />,
};

describe('Flujo de compra en Chromium - carrito persistente', () => {
  beforeEach(() => {
    localStorage.clear();
    finanzasService.misCuotas.mockResolvedValue(CUOTAS);
    finanzasService.misBoletas.mockResolvedValue([]);
  });

  it('el carrito queda guardado en localStorage y sobrevive a recargar la página', async () => {
    const vista = renderConCarrito(RUTAS, { ruta: '/alumno/mensualidades' });
    const pendientes = await screen.findByRole('region', { name: 'Cuotas pendientes' });
    await userEvent.click(within(pendientes).getAllByRole('button', { name: 'Agregar al carrito' })[0]);

    const guardado = JSON.parse(localStorage.getItem(claveCarrito(ALUMNO.id)));
    expect(guardado.map((c) => c.id)).toEqual([2]);

    vista.unmount(); // "recargar": se destruye la app y se vuelve a montar
    renderConCarrito(RUTAS, { ruta: '/alumno/carrito' });
    expect(screen.getByText('Mensualidad Noviembre 2026')).toBeVisible();
  });

  it('compra de punta a punta: agregar, pagar y ver la boleta', async () => {
    finanzasService.pagar.mockResolvedValue(BOLETA);
    renderConCarrito(RUTAS, { ruta: '/alumno/mensualidades' });

    const pendientes = await screen.findByRole('region', { name: 'Cuotas pendientes' });
    await userEvent.click(within(pendientes).getAllByRole('button', { name: 'Agregar al carrito' })[0]);
    await userEvent.click(screen.getByRole('button', { name: 'Ir a pagar' }));

    await userEvent.selectOptions(await screen.findByLabelText('Medio de pago *'), 'WEBPAY');
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar pago ($319.000)' }));

    expect(finanzasService.pagar).toHaveBeenCalledWith([2], 'WEBPAY');
    expect(await screen.findByText('B-000007')).toBeVisible();
    expect(screen.getByText('Total pagado')).toBeVisible();
    expect(JSON.parse(localStorage.getItem(claveCarrito(ALUMNO.id)))).toEqual([]);
  });
});
