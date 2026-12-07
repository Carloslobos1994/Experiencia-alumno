import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import NavbarPublica, { ENLACES_PUBLICOS } from './NavbarPublica';
import { useAuth } from '../../hooks/useAuth';

vi.mock('../../hooks/useAuth', () => ({ useAuth: vi.fn() }));

function renderizar(ruta = '/') {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <NavbarPublica />
    </MemoryRouter>,
  );
}

describe('NavbarPublica - navegación de la parte pública', () => {
  it('muestra los enlaces públicos y el botón para iniciar sesión', () => {
    useAuth.mockReturnValue({ usuario: null });
    renderizar();
    for (const enlace of ENLACES_PUBLICOS) {
      expect(screen.getByRole('link', { name: enlace.texto })).toHaveAttribute('href', enlace.ruta);
    }
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('button', { name: 'Abrir menú' })).toBeInTheDocument();
  });

  it('marca como activa la página actual', () => {
    useAuth.mockReturnValue({ usuario: null });
    renderizar('/noticias');
    expect(screen.getByRole('link', { name: 'Noticias' })).toHaveClass('active');
    expect(screen.getByRole('link', { name: 'Inicio' })).not.toHaveClass('active');
  });

  it('con sesión iniciada ofrece ir al portal según el rol', () => {
    useAuth.mockReturnValue({ usuario: { rol: 'PROFESOR' } });
    renderizar();
    expect(screen.getByRole('button', { name: 'Ir a mi portal' })).toHaveAttribute('href', '/profesor/cursos');
    expect(screen.queryByRole('button', { name: 'Iniciar sesión' })).not.toBeInTheDocument();
  });
});
