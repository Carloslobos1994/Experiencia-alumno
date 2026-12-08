// PRUEBA EN NAVEGADOR REAL (Chromium): formulario de contacto con teclado real,
// foco real y estilos reales de Bootstrap para los errores (borde rojo).
import 'bootstrap/dist/css/bootstrap.min.css';
import '../../styles/tema.css';
import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import ContactoView from './ContactoView';

const ROJO_BOOTSTRAP = 'rgb(220, 53, 69)';

describe('ContactoView en Chromium - validación y accesibilidad', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('se recorre con la tecla Tab en el orden de los campos', async () => {
    render(<ContactoView />);
    await userEvent.click(screen.getByLabelText('Nombre completo *'));
    await userEvent.tab();
    expect(screen.getByLabelText('Correo electrónico *')).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByLabelText('Asunto *')).toHaveFocus();
  });

  it('al enviar vacío pinta en rojo los campos y pone el foco en el primero con error', async () => {
    render(<ContactoView />);
    await userEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    const nombre = screen.getByLabelText('Nombre completo *');
    expect(nombre).toHaveFocus();
    expect(nombre).toHaveClass('is-invalid');
    // Bootstrap anima el color del borde (transition), por eso se espera a que termine
    await waitFor(() => expect(getComputedStyle(nombre).borderColor).toBe(ROJO_BOOTSTRAP));
    expect(screen.getByText('Ingresa tu nombre')).toBeVisible();
  });

  it('un correo de otro dominio muestra el error contextual mientras se escribe', async () => {
    render(<ContactoView />);
    await userEvent.type(screen.getByLabelText('Correo electrónico *'), 'carlos@hotmail.com');
    expect(screen.getByText(/Dominio no permitido/)).toBeVisible();
  });

  it('con los datos correctos guarda el mensaje en el localStorage del navegador', async () => {
    render(<ContactoView />);
    await userEvent.type(screen.getByLabelText('Nombre completo *'), 'Carlos Lobos');
    await userEvent.type(screen.getByLabelText('Correo electrónico *'), 'carl.lobos@duocuc.cl');
    await userEvent.type(screen.getByLabelText('Asunto *'), 'Consulta de matrícula');
    await userEvent.type(screen.getByLabelText('Mensaje *'), 'Necesito el certificado de alumno regular.');
    await userEvent.click(screen.getByLabelText('Acepto que me contacten a este correo'));
    await userEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(await screen.findByText(/C-0001/)).toBeVisible();
    const guardados = JSON.parse(localStorage.getItem('experiencia-alumno-contactos'));
    expect(guardados[0]).toMatchObject({ nombre: 'Carlos Lobos', asunto: 'Consulta de matrícula' });
  });
});
