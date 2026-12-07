import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import NoticiasView, { filtrarNoticias } from './NoticiasView';
import { NOTICIAS } from '../../data/noticias';

function renderizar() {
  return render(
    <MemoryRouter>
      <NoticiasView />
    </MemoryRouter>,
  );
}

describe('NoticiasView - listado con búsqueda y filtro', () => {
  it('muestra todas las noticias al inicio', () => {
    renderizar();
    expect(screen.getAllByRole('article')).toHaveLength(NOTICIAS.length);
  });

  it('filtra por categoría (estado con useState)', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.selectOptions(screen.getByLabelText('Filtrar por categoría'), 'Finanzas');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Paga tus mensualidades en línea con el carrito' })).toBeInTheDocument();
  });

  it('busca por texto y avisa cuando no hay resultados', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(screen.getByLabelText('Buscar noticias'), 'encuesta');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    await user.clear(screen.getByLabelText('Buscar noticias'));
    await user.type(screen.getByLabelText('Buscar noticias'), 'xyz inexistente');
    expect(screen.getByText('No hay noticias que coincidan con tu búsqueda.')).toBeInTheDocument();
  });

  it('el formulario de búsqueda no recarga la página al presionar Enter', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(screen.getByLabelText('Buscar noticias'), 'notas{enter}');
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });

  it('filtrarNoticias combina texto (sin mayúsculas ni espacios) y categoría', () => {
    expect(filtrarNoticias(NOTICIAS, '  NOTAS ', '')).toHaveLength(1);
    expect(filtrarNoticias(NOTICIAS, '', 'Académico')).toHaveLength(2);
    expect(filtrarNoticias(NOTICIAS, 'carrito', 'Académico')).toHaveLength(0);
  });
});
