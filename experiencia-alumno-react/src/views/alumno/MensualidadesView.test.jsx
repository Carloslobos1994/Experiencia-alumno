import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MensualidadesView from './MensualidadesView';
import { finanzasService } from '../../api/servicios';
import { claveCarrito } from '../../context/CarritoProvider';
import { ALUMNO, renderConCarrito } from '../../test/utilidades';

vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({ usuario: { id: 4, nombre: 'Carlos', carrera: 'Analista Programador', rol: 'ALUMNO' } }),
}));
vi.mock('../../api/servicios', () => ({
  finanzasService: { misCuotas: vi.fn(), misBoletas: vi.fn(), pagar: vi.fn() },
}));

const CUOTAS = [
  { id: 1, concepto: 'Mensualidad Octubre 2026', categoriaNombre: 'Mensualidad', vencimiento: '2026-10-25', monto: 319000, estado: 'PAGADA' },
  { id: 2, concepto: 'Mensualidad Noviembre 2026', categoriaNombre: 'Mensualidad', vencimiento: '2026-11-25', monto: 319000, estado: 'PENDIENTE' },
  { id: 3, concepto: 'Mensualidad Diciembre 2026', categoriaNombre: 'Mensualidad', vencimiento: '2026-12-25', monto: 319000, estado: 'PENDIENTE' },
];
const BOLETA = { id: 1, numero: 'B-000001', fecha: '2026-10-20T10:30:00', medioPago: 'WEBPAY', total: 319000, detalles: [{ concepto: 'Mensualidad Octubre 2026' }] };

const renderizar = () => renderConCarrito({ '/alumno/mensualidades': <MensualidadesView />, '/alumno/carrito': <p>Página del carrito</p> });

describe('MensualidadesView - cuotas, carrito y boletas', () => {
  beforeEach(() => {
    localStorage.clear();
    finanzasService.misCuotas.mockResolvedValue(CUOTAS);
    finanzasService.misBoletas.mockResolvedValue([BOLETA]);
  });

  it('carga desde el backend las cuotas y las boletas del alumno', async () => {
    renderizar();
    expect(await screen.findByRole('heading', { name: 'Cuotas pendientes' })).toBeInTheDocument();
    expect(finanzasService.misCuotas).toHaveBeenCalled();
    expect(screen.getByText('B-000001')).toBeInTheDocument();
    expect(screen.getByText('20-10-2026 10:30')).toBeInTheDocument();
  });

  it('las cuotas pendientes aparecen como cards y solo ellas tienen casilla en la tabla', async () => {
    renderizar();
    const pendientes = await screen.findByRole('region', { name: 'Cuotas pendientes' });
    expect(within(pendientes).getAllByRole('article')).toHaveLength(2);
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  });

  it('"Ir a pagar" está deshabilitado con el carrito vacío', async () => {
    renderizar();
    const boton = await screen.findByRole('button', { name: 'Ir a pagar' });
    expect(boton).toBeDisabled();
  });

  it('al agregar una cuota desde su card se suma al carrito y se guarda en localStorage', async () => {
    const user = userEvent.setup();
    renderizar();
    const pendientes = await screen.findByRole('region', { name: 'Cuotas pendientes' });
    await user.click(within(pendientes).getAllByRole('button', { name: 'Agregar al carrito' })[0]);
    expect(screen.getByText('1 cuota(s)')).toBeInTheDocument();
    expect(screen.getByLabelText('Seleccionar Mensualidad Noviembre 2026')).toBeChecked();
    expect(JSON.parse(localStorage.getItem(claveCarrito(ALUMNO.id)))).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Quitar del carrito' }));
    expect(screen.getByText('0 cuota(s)')).toBeInTheDocument();
  });

  it('las casillas de la tabla también agregan y quitan cuotas, y suman el total', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findByRole('region', { name: 'Cuotas pendientes' });
    await user.click(screen.getByLabelText('Seleccionar Mensualidad Noviembre 2026'));
    await user.click(screen.getByLabelText('Seleccionar Mensualidad Diciembre 2026'));
    expect(screen.getByText('2 cuota(s)')).toBeInTheDocument();
    expect(screen.getByText('$638.000')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Seleccionar Mensualidad Diciembre 2026'));
    expect(screen.getByText('1 cuota(s)')).toBeInTheDocument();
  });

  it('"Ir a pagar" lleva a la página del carrito', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findByRole('region', { name: 'Cuotas pendientes' });
    await user.click(screen.getByLabelText('Seleccionar Mensualidad Noviembre 2026'));
    await user.click(screen.getByRole('button', { name: 'Ir a pagar' }));
    expect(await screen.findByText('Página del carrito')).toBeInTheDocument();
  });

  it('saca del carrito las cuotas que ya fueron pagadas en otra sesión', async () => {
    localStorage.setItem(claveCarrito(ALUMNO.id), JSON.stringify([
      { id: 1, concepto: 'Mensualidad Octubre 2026', monto: 319000 },
      { id: 2, concepto: 'Mensualidad Noviembre 2026', monto: 319000 },
    ]));
    renderizar();
    await screen.findByRole('region', { name: 'Cuotas pendientes' });
    await waitFor(() => expect(JSON.parse(localStorage.getItem(claveCarrito(ALUMNO.id)))).toHaveLength(1));
    expect(screen.getByText('1 cuota(s)')).toBeInTheDocument();
  });

  it('si el alumno está al día lo indica, y sin boletas muestra un aviso', async () => {
    finanzasService.misCuotas.mockResolvedValue([CUOTAS[0]]);
    finanzasService.misBoletas.mockResolvedValue([]);
    renderizar();
    expect(await screen.findByText('¡Estás al día! No tienes cuotas pendientes.')).toBeInTheDocument();
    expect(screen.getByText('Aún no tienes boletas.')).toBeInTheDocument();
  });

  it('si el backend falla muestra el error', async () => {
    finanzasService.misCuotas.mockRejectedValue({ response: { data: { mensaje: 'Servicio no disponible' } } });
    renderizar();
    expect(await screen.findByText('Servicio no disponible')).toBeInTheDocument();
  });
});
