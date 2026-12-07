import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TablaCuotas from './TablaCuotas';

const CUOTAS = [
  { id: 1, concepto: 'Mensualidad Octubre 2026', categoriaNombre: 'Mensualidad', vencimiento: '2026-10-25', monto: 319000, estado: 'PAGADA', alumnoNombre: 'Carlos' },
  { id: 2, concepto: 'Mensualidad Noviembre 2026', categoriaNombre: 'Mensualidad', vencimiento: '2026-11-25', monto: 319000, estado: 'PENDIENTE', alumnoNombre: 'Angelo' },
];

describe('TablaCuotas - tabla reutilizable de cuotas', () => {
  it('sin cuotas muestra un mensaje', () => {
    render(<TablaCuotas cuotas={[]} />);
    expect(screen.getByText('No hay cuotas registradas.')).toBeInTheDocument();
  });

  it('solo las cuotas pendientes tienen casilla y al marcarla avisa con su id', async () => {
    const onToggle = vi.fn();
    render(<TablaCuotas cuotas={CUOTAS} seleccionadas={[2]} onToggle={onToggle} />);
    const casillas = screen.getAllByRole('checkbox');
    expect(casillas).toHaveLength(1);
    expect(casillas[0]).toBeChecked();
    await userEvent.setup().click(casillas[0]);
    expect(onToggle).toHaveBeenCalledWith(2);
  });

  it('puede mostrar la columna Alumno y acciones por fila (vista de Finanzas)', () => {
    render(<TablaCuotas cuotas={CUOTAS} mostrarAlumno acciones={(c) => <button type="button">Eliminar {c.id}</button>} />);
    expect(screen.getByRole('columnheader', { name: 'Alumno' })).toBeInTheDocument();
    expect(screen.getByText('Angelo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Eliminar 2' })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });
});
