import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import PagoResultadoView from './PagoResultadoView';

function renderizar(resultado, state) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: `/alumno/pago/${resultado}`, state }]}>
      <Routes>
        <Route path="/alumno/pago/:resultado" element={<PagoResultadoView />} />
      </Routes>
    </MemoryRouter>,
  );
}

const BOLETA = {
  numero: 'B-000009', fecha: '2026-12-06T10:15:00', medioPago: 'DEBITO', total: 638000,
  detalles: [
    { cuotaId: 2, concepto: 'Mensualidad Noviembre 2026', monto: 319000 },
    { cuotaId: 3, concepto: 'Mensualidad Diciembre 2026', monto: 319000 },
  ],
};

describe('PagoResultadoView - resultado del pago (useParams + useLocation)', () => {
  it('pago exitoso: muestra la boleta con su detalle y total', () => {
    renderizar('exitoso', { boleta: BOLETA });
    expect(screen.getByRole('heading', { name: '¡Pago realizado con éxito!' })).toBeInTheDocument();
    expect(screen.getByText('B-000009')).toBeInTheDocument();
    expect(screen.getByText('Mensualidad Diciembre 2026')).toBeInTheDocument();
    expect(screen.getByText('$638.000')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Volver a mensualidades' })).toHaveAttribute('href', '/alumno/mensualidades');
  });

  it('pago exitoso sin boleta en la navegación (por ejemplo, tras recargar)', () => {
    renderizar('exitoso');
    expect(screen.getByText('Puedes revisar tu boleta en la sección Mensualidades.')).toBeInTheDocument();
  });

  it('boleta sin detalles no rompe la vista', () => {
    renderizar('exitoso', { boleta: { ...BOLETA, detalles: undefined } });
    expect(screen.getByText('Total pagado')).toBeInTheDocument();
  });

  it('pago rechazado: muestra el motivo y permite volver al carrito', () => {
    renderizar('rechazado', { mensaje: 'Fondos insuficientes' });
    expect(screen.getByRole('heading', { name: 'No se pudo realizar el pago' })).toBeInTheDocument();
    expect(screen.getByText('Fondos insuficientes')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Volver al carrito' })).toHaveAttribute('href', '/alumno/carrito');
  });

  it('pago rechazado sin mensaje usa un texto por defecto', () => {
    renderizar('rechazado');
    expect(screen.getByText('El pago fue rechazado.')).toBeInTheDocument();
  });
});
