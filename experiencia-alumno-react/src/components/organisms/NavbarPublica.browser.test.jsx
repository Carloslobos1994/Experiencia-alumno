// PRUEBA EN NAVEGADOR REAL (Chromium): diseño responsive de la barra pública.
// jsdom no aplica CSS, por eso esto solo se puede comprobar en un navegador:
// se carga Bootstrap + tema.css y se cambia el tamaño de la ventana con page.viewport().
import 'bootstrap/dist/css/bootstrap.min.css';
import '../../styles/tema.css';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import NavbarPublica from './NavbarPublica';
import { AuthContext } from '../../context/AuthContext';

function renderizar() {
  return render(
    <AuthContext.Provider value={{ usuario: null }}>
      <MemoryRouter>
        <NavbarPublica />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('NavbarPublica en Chromium - responsive con Bootstrap', () => {
  afterEach(async () => {
    await page.viewport(1280, 800);
  });

  it('en escritorio (1280px) muestra los enlaces y oculta el botón hamburguesa', async () => {
    await page.viewport(1280, 800);
    renderizar();
    expect(screen.getByRole('link', { name: 'Nosotros' })).toBeVisible();
    // El botón existe en el HTML, pero Bootstrap lo oculta con CSS (display: none) en pantallas grandes
    expect(screen.getByLabelText('Abrir menú')).not.toBeVisible();
  });

  it('en celular (375px) los enlaces se esconden y aparecen al tocar el botón hamburguesa', async () => {
    await page.viewport(375, 667);
    renderizar();
    const hamburguesa = screen.getByRole('button', { name: 'Abrir menú' });
    expect(hamburguesa).toBeVisible();
    expect(screen.getByText('Nosotros')).not.toBeVisible();

    await userEvent.click(hamburguesa);

    await waitFor(() => expect(screen.getByText('Nosotros')).toBeVisible());
    expect(hamburguesa).not.toHaveClass('collapsed');
  });
});
