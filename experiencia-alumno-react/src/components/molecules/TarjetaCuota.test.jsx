import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TarjetaCuota from './TarjetaCuota';

const CUOTA = { id: 2, concepto: 'Mensualidad Noviembre 2026', categoriaNombre: 'Mensualidad', vencimiento: '2026-11-25', monto: 319000 };

describe('TarjetaCuota - card de una cuota pendiente', () => {
  it('muestra concepto, categoría, vencimiento y monto recibidos por props', () => {
    render(<TarjetaCuota cuota={CUOTA} enCarrito={false} onAlternar={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'Mensualidad Noviembre 2026' })).toBeInTheDocument();
    expect(screen.getByText('Mensualidad')).toBeInTheDocument();
    expect(screen.getByText('Vence el 25-11-2026')).toBeInTheDocument();
    expect(screen.getByText('$319.000')).toBeInTheDocument();
  });

  it('el botón agrega la cuota (evento onAlternar) cuando no está en el carrito', async () => {
    const onAlternar = vi.fn();
    render(<TarjetaCuota cuota={CUOTA} enCarrito={false} onAlternar={onAlternar} />);
    const boton = screen.getByRole('button', { name: 'Agregar al carrito' });
    expect(boton).toHaveAttribute('aria-pressed', 'false');
    await userEvent.setup().click(boton);
    expect(onAlternar).toHaveBeenCalledWith(CUOTA);
  });

  it('si ya está en el carrito ofrece quitarla y cambia de estilo', () => {
    const { container } = render(<TarjetaCuota cuota={CUOTA} enCarrito onAlternar={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Quitar del carrito' })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('article')).toHaveClass('en-carrito');
  });
});
