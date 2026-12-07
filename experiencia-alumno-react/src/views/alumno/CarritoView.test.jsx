import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CarritoView from './CarritoView';
import { finanzasService } from '../../api/servicios';
import { claveCarrito } from '../../context/CarritoProvider';
import { ALUMNO, renderConCarrito } from '../../test/utilidades';

vi.mock('../../api/servicios', () => ({ finanzasService: { pagar: vi.fn() } }));

const ITEMS = [
  { id: 2, concepto: 'Mensualidad Noviembre 2026', monto: 319000, vencimiento: '2026-11-25' },
  { id: 3, concepto: 'Mensualidad Diciembre 2026', monto: 319000, vencimiento: '2026-12-25' },
];

function MostrarEstado({ titulo }) {
  return <p>{titulo}</p>;
}

function renderizar() {
  return renderConCarrito({
    '/alumno/carrito': <CarritoView />,
    '/alumno/mensualidades': <MostrarEstado titulo="Mensualidades" />,
    '/alumno/pago/exitoso': <MostrarEstado titulo="Pago exitoso" />,
    '/alumno/pago/rechazado': <MostrarEstado titulo="Pago rechazado" />,
  });
}

describe('CarritoView - checkout del carrito de mensualidades', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(claveCarrito(ALUMNO.id), JSON.stringify(ITEMS));
  });

  it('lista las cuotas del carrito con el total', () => {
    renderizar();
    expect(screen.getByText('Mensualidad Noviembre 2026')).toBeInTheDocument();
    expect(screen.getByText('25-12-2026')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirmar pago ($638.000)' })).toBeInTheDocument();
  });

  it('exige elegir un medio de pago antes de pagar', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.click(screen.getByRole('button', { name: /confirmar pago/i }));
    expect(screen.getByLabelText('Medio de pago *')).toHaveClass('is-invalid');
    expect(screen.getByRole('alert')).toHaveTextContent('Elige cómo vas a pagar antes de confirmar');
    expect(finanzasService.pagar).not.toHaveBeenCalled();
  });

  it('quitar una cuota actualiza el total', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.click(screen.getByRole('button', { name: 'Quitar Mensualidad Diciembre 2026' }));
    expect(screen.getByRole('button', { name: 'Confirmar pago ($319.000)' })).toBeInTheDocument();
  });

  it('paga: envía los ids y el medio al backend, vacía el carrito y va a pago exitoso', async () => {
    const user = userEvent.setup();
    let resolver;
    finanzasService.pagar.mockReturnValue(new Promise((r) => { resolver = r; }));
    renderizar();
    await user.selectOptions(screen.getByLabelText('Medio de pago *'), 'DEBITO');
    await user.click(screen.getByRole('button', { name: /confirmar pago/i }));
    expect(screen.getByRole('button', { name: 'Procesando...' })).toBeDisabled();
    resolver({ numero: 'B-000009', total: 638000 });
    expect(await screen.findByText('Pago exitoso')).toBeInTheDocument();
    expect(finanzasService.pagar).toHaveBeenCalledWith([2, 3], 'DEBITO');
    expect(JSON.parse(localStorage.getItem(claveCarrito(ALUMNO.id)))).toEqual([]);
  });

  it('si el backend rechaza el pago va a pago rechazado y conserva el carrito', async () => {
    const user = userEvent.setup();
    finanzasService.pagar.mockRejectedValue({ response: { status: 400, data: { mensaje: 'La cuota ya fue pagada' } } });
    renderizar();
    await user.selectOptions(screen.getByLabelText('Medio de pago *'), 'WEBPAY');
    await user.click(screen.getByRole('button', { name: /confirmar pago/i }));
    expect(await screen.findByText('Pago rechazado')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(claveCarrito(ALUMNO.id)))).toHaveLength(2);
  });

  it('con el carrito vacío invita a volver a mensualidades', async () => {
    const user = userEvent.setup();
    localStorage.clear();
    renderizar();
    expect(screen.getByText('Tu carrito está vacío.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ver mis mensualidades' }));
    expect(await screen.findByText('Mensualidades')).toBeInTheDocument();
  });
});
