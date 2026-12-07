import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Footer from './Footer';

describe('Footer - pie de página informativo', () => {
  it('usa la etiqueta <footer> con enlaces de navegación, contacto y derechos', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );
    const pie = screen.getByRole('contentinfo');
    const enlaces = within(screen.getByRole('navigation', { name: 'Enlaces del sitio' })).getAllByRole('link');
    expect(enlaces.map((a) => a.getAttribute('href'))).toEqual(['/', '/nosotros', '/noticias', '/contacto']);
    expect(within(pie).getByRole('link', { name: 'experiencia.alumno@duocuc.cl' })).toHaveAttribute('href', 'mailto:experiencia.alumno@duocuc.cl');
    expect(within(pie).getByText(new RegExp(`© ${new Date().getFullYear()} Duoc UC`))).toBeInTheDocument();
  });
});
