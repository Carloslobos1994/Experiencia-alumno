import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import PlantillaPublica from './PlantillaPublica';
import PlantillaPrincipal from './PlantillaPrincipal';

vi.mock('../../hooks/useAuth', () => ({ useAuth: () => ({ usuario: { nombre: 'Carlos', rol: 'ALUMNO' }, logout: vi.fn() }) }));
vi.mock('../../api/servicios', () => ({ mensajesService: { noLeidos: vi.fn(() => Promise.resolve({ noLeidos: 0 })) } }));

function renderizar(Plantilla) {
  return render(
    <MemoryRouter>
      <Routes>
        <Route element={<Plantilla />}>
          <Route path="/" element={<p>Contenido de la página</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('Plantillas - estructura semántica HTML5', () => {
  it('PlantillaPublica tiene header, main con el contenido y footer', () => {
    renderizar(PlantillaPublica);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent('Contenido de la página');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('PlantillaPrincipal (privada) tiene navbar, main y footer', async () => {
    renderizar(PlantillaPrincipal);
    expect(screen.getAllByRole('navigation')).toHaveLength(2); // menú principal y enlaces del footer
    expect(screen.getByRole('main')).toHaveTextContent('Contenido de la página');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(await screen.findByLabelText('Carrito: 0 cuota(s)')).toBeInTheDocument();
  });
});
