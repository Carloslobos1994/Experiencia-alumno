import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import TarjetaNoticia from './TarjetaNoticia';

const NOTICIA = { slug: 'mi-noticia', titulo: 'Título de prueba', categoria: 'Finanzas', fecha: '2026-11-12', resumen: 'Resumen corto' };

describe('TarjetaNoticia - card de noticia', () => {
  it('muestra los datos de la noticia dentro de un <article> y enlaza a su detalle', () => {
    const { container } = render(
      <MemoryRouter>
        <TarjetaNoticia noticia={NOTICIA} />
      </MemoryRouter>,
    );
    expect(container.querySelector('article')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Título de prueba' })).toBeInTheDocument();
    expect(screen.getByText('Finanzas')).toBeInTheDocument();
    expect(screen.getByText('12-11-2026')).toHaveAttribute('datetime', '2026-11-12');
    expect(screen.getByRole('link', { name: 'Leer más: Título de prueba' })).toHaveAttribute('href', '/noticias/mi-noticia');
  });
});
