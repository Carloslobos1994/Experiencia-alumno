import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import NoticiaDetalleView from './NoticiaDetalleView';

function renderizar(ruta) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/noticias/:slug" element={<NoticiaDetalleView />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('NoticiaDetalleView - detalle con useParams', () => {
  it('lee el slug de la URL y muestra la noticia completa', () => {
    renderizar('/noticias/encuesta-docente-2026-2');
    expect(screen.getByRole('heading', { level: 1, name: 'Ya está abierta la Encuesta Docente 2026-2' })).toBeInTheDocument();
    expect(screen.getByText(/la encuesta docente es anónima/i)).toBeInTheDocument();
    expect(screen.getByText('20-11-2026')).toHaveAttribute('datetime', '2026-11-20');
    expect(screen.getByRole('button', { name: '← Volver a noticias' })).toHaveAttribute('href', '/noticias');
  });

  it('si el slug no existe avisa y ofrece volver', () => {
    renderizar('/noticias/no-existe');
    expect(screen.getByText('La noticia que buscas no existe o fue retirada.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Volver a noticias' })).toHaveAttribute('href', '/noticias');
  });
});
