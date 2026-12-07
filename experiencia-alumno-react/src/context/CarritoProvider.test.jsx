import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { CarritoProvider, claveCarrito } from './CarritoProvider';
import { AuthContext } from './AuthContext';
import { useCarrito } from '../hooks/useCarrito';

const NOVIEMBRE = { id: 2, concepto: 'Mensualidad Noviembre 2026', monto: 319000, vencimiento: '2026-11-25', estado: 'PENDIENTE' };
const DICIEMBRE = { id: 3, concepto: 'Mensualidad Diciembre 2026', monto: 319000, vencimiento: '2026-12-25', estado: 'PENDIENTE' };

let carritoActual;
function Espia() {
  carritoActual = useCarrito();
  return <p>{`${carritoActual.cantidad} cuotas · ${carritoActual.total}`}</p>;
}

function renderizar(usuario = { id: 4 }) {
  const resultado = render(
    <AuthContext.Provider value={{ usuario }}>
      <CarritoProvider>
        <Espia />
      </CarritoProvider>
    </AuthContext.Provider>,
  );
  return resultado;
}

describe('CarritoProvider - carrito de mensualidades en localStorage', () => {
  beforeEach(() => localStorage.clear());

  it('agrega cuotas sin duplicarlas y calcula cantidad y total', () => {
    renderizar();
    act(() => carritoActual.agregar(NOVIEMBRE));
    act(() => carritoActual.agregar(NOVIEMBRE));
    act(() => carritoActual.agregar(DICIEMBRE));
    expect(screen.getByText('2 cuotas · 638000')).toBeInTheDocument();
    expect(carritoActual.contiene(2)).toBe(true);
    expect(carritoActual.items[0]).toEqual({ id: 2, concepto: 'Mensualidad Noviembre 2026', monto: 319000, vencimiento: '2026-11-25' });
  });

  it('guarda el carrito en localStorage por usuario y lo recupera al volver a montar', () => {
    const { unmount } = renderizar();
    act(() => carritoActual.agregar(NOVIEMBRE));
    expect(JSON.parse(localStorage.getItem(claveCarrito(4)))).toHaveLength(1);
    unmount();
    renderizar();
    expect(screen.getByText('1 cuotas · 319000')).toBeInTheDocument();
  });

  it('quitar, quitarVarios y vaciar actualizan el carrito', () => {
    renderizar();
    act(() => {
      carritoActual.agregar(NOVIEMBRE);
      carritoActual.agregar(DICIEMBRE);
    });
    act(() => carritoActual.quitar(2));
    expect(carritoActual.contiene(2)).toBe(false);
    act(() => carritoActual.agregar(NOVIEMBRE));
    act(() => carritoActual.quitarVarios([2, 3]));
    expect(carritoActual.cantidad).toBe(0);
    act(() => carritoActual.agregar(NOVIEMBRE));
    act(() => carritoActual.vaciar());
    expect(screen.getByText('0 cuotas · 0')).toBeInTheDocument();
  });

  it('sincronizar deja solo las cuotas que siguen pendientes', () => {
    renderizar();
    act(() => {
      carritoActual.agregar(NOVIEMBRE);
      carritoActual.agregar(DICIEMBRE);
    });
    const antes = carritoActual.items;
    act(() => carritoActual.sincronizar([2, 3]));
    expect(carritoActual.items).toBe(antes); // sin cambios no se crea un arreglo nuevo
    act(() => carritoActual.sincronizar([3]));
    expect(carritoActual.items.map((i) => i.id)).toEqual([3]);
  });

  it('sin usuario el carrito existe en memoria pero no se guarda', () => {
    renderizar(null);
    act(() => carritoActual.agregar(NOVIEMBRE));
    expect(carritoActual.cantidad).toBe(1);
    expect(localStorage.length).toBe(0);
  });

  it('al cambiar de usuario carga el carrito del nuevo usuario', () => {
    localStorage.setItem(claveCarrito(7), JSON.stringify([{ id: 9, concepto: 'Matrícula', monto: 100000 }]));
    const { rerender } = renderizar({ id: 4 });
    expect(carritoActual.cantidad).toBe(0);
    rerender(
      <AuthContext.Provider value={{ usuario: { id: 7 } }}>
        <CarritoProvider>
          <Espia />
        </CarritoProvider>
      </AuthContext.Provider>,
    );
    expect(screen.getByText('1 cuotas · 100000')).toBeInTheDocument();
  });

  it('fuera de un CarritoProvider useCarrito devuelve un carrito vacío que no falla', async () => {
    render(<Espia />);
    expect(screen.getByText('0 cuotas · 0')).toBeInTheDocument();
    expect(carritoActual.contiene(1)).toBe(false);
    expect(() => {
      carritoActual.agregar(NOVIEMBRE);
      carritoActual.quitar(1);
      carritoActual.quitarVarios([1]);
      carritoActual.sincronizar([]);
      carritoActual.vaciar();
    }).not.toThrow();
    await userEvent.setup().click(document.body);
  });
});
