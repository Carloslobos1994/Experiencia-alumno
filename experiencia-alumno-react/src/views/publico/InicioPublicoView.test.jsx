import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import InicioPublicoView, { FUNCIONES_POR_ROL, VIDEO_PRESENTACION } from './InicioPublicoView';
import { useAuth } from '../../hooks/useAuth';

vi.mock('../../hooks/useAuth', () => ({ useAuth: vi.fn() }));

function renderizar() {
  return render(
    <MemoryRouter>
      <InicioPublicoView />
    </MemoryRouter>,
  );
}

describe('InicioPublicoView - portada pública', () => {
  it('organiza el contenido en secciones con títulos (HTML5 semántico)', () => {
    useAuth.mockReturnValue({ usuario: null });
    const { container } = renderizar();
    expect(screen.getByRole('heading', { level: 1, name: 'Todo tu semestre en un solo portal' })).toBeInTheDocument();
    expect(container.querySelectorAll('section')).toHaveLength(4);
    expect(screen.getByRole('region', { name: 'Un portal para cada rol' })).toBeInTheDocument();
  });

  it('muestra una tarjeta por rol', () => {
    useAuth.mockReturnValue({ usuario: null });
    renderizar();
    const roles = screen.getByRole('region', { name: 'Un portal para cada rol' });
    expect(within(roles).getAllByRole('article')).toHaveLength(FUNCIONES_POR_ROL.length);
    expect(within(roles).getByRole('heading', { name: 'Administración' })).toBeInTheDocument();
  });

  it('incluye el video embebido con controles y su fuente mp4', () => {
    useAuth.mockReturnValue({ usuario: null });
    renderizar();
    const video = screen.getByLabelText('Presentación del proyecto Experiencia Alumno');
    expect(video.tagName).toBe('VIDEO');
    expect(video).toHaveAttribute('controls');
    expect(video.querySelector('source')).toHaveAttribute('src', VIDEO_PRESENTACION);
    expect(screen.getByRole('group', { name: 'Velocidad del video' })).toBeInTheDocument();
  });

  it('los botones de velocidad cambian la velocidad de reproducción del video', async () => {
    useAuth.mockReturnValue({ usuario: null });
    renderizar();
    const user = userEvent.setup();
    const video = screen.getByLabelText('Presentación del proyecto Experiencia Alumno');
    await user.click(screen.getByRole('button', { name: '1.5x' }));
    expect(video.playbackRate).toBe(1.5);
    expect(screen.getByRole('button', { name: '1.5x' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '1x' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('el carrusel muestra las capturas con flechas y, si una imagen falta, su título', () => {
    useAuth.mockReturnValue({ usuario: null });
    renderizar();
    expect(screen.getByRole('button', { name: 'Captura siguiente' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Captura anterior' })).toBeInTheDocument();
    const imagen = screen.getByAltText(/Bienvenida:/);
    fireEvent.error(imagen);
    expect(screen.getByRole('heading', { name: 'Bienvenida' })).toBeInTheDocument();
  });

  it('lista las 3 últimas noticias con enlace a todas', () => {
    useAuth.mockReturnValue({ usuario: null });
    renderizar();
    const noticias = screen.getByRole('region', { name: 'Últimas noticias' });
    expect(within(noticias).getAllByRole('article')).toHaveLength(3);
    expect(within(noticias).getByRole('link', { name: 'Ver todas' })).toHaveAttribute('href', '/noticias');
  });

  it('sin sesión invita a iniciar sesión y con sesión lleva al portal del rol', () => {
    useAuth.mockReturnValue({ usuario: null });
    const { unmount } = renderizar();
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toHaveAttribute('href', '/login');
    unmount();
    useAuth.mockReturnValue({ usuario: { rol: 'ALUMNO' } });
    renderizar();
    expect(screen.getByRole('button', { name: 'Ir a mi portal' })).toHaveAttribute('href', '/alumno');
  });
});
