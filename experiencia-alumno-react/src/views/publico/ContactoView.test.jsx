import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import ContactoView from './ContactoView';
import { CLAVE_CONTACTOS, leerLista } from '../../utils/almacenamiento';

async function completar(user, { nombre = 'Carlos Lobos', correo = 'carlos@duocuc.cl', asunto = 'Pagos y mensualidades', mensaje = 'Necesito ayuda con mi cuota de noviembre', acepto = true } = {}) {
  if (nombre) await user.type(screen.getByLabelText('Nombre completo *'), nombre);
  if (correo) await user.type(screen.getByLabelText('Correo electrónico *'), correo);
  if (asunto) await user.type(screen.getByLabelText('Asunto *'), asunto);
  if (mensaje) await user.type(screen.getByLabelText('Mensaje *'), mensaje);
  if (acepto) await user.click(screen.getByLabelText('Acepto que me contacten a este correo'));
}

describe('ContactoView - formulario de contacto validado', () => {
  beforeEach(() => localStorage.clear());

  it('cada campo tiene su etiqueta, autocompletar y sugerencias', () => {
    const { container } = render(<ContactoView />);
    expect(screen.getByLabelText('Nombre completo *')).toHaveAttribute('autocomplete', 'name');
    expect(screen.getByLabelText('Correo electrónico *')).toHaveAttribute('autocomplete', 'email');
    expect(screen.getByLabelText('Asunto *')).toHaveAttribute('list', 'sugerencias-asunto');
    expect(container.querySelectorAll('#sugerencias-asunto option')).toHaveLength(4);
    expect(screen.getByText(/dominios aceptados/i)).toBeInTheDocument();
  });

  it('muestra el error bajo el campo mientras se escribe', async () => {
    const user = userEvent.setup();
    render(<ContactoView />);
    await user.type(screen.getByLabelText('Correo electrónico *'), 'carlos@hotmail.com');
    expect(screen.getByText(/dominio no permitido/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Correo electrónico *')).toHaveClass('is-invalid');
  });

  it('el contador de caracteres del mensaje se actualiza', async () => {
    const user = userEvent.setup();
    render(<ContactoView />);
    expect(screen.getByText('0/500')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Mensaje *'), 'Hola');
    expect(screen.getByText('4/500')).toBeInTheDocument();
  });

  it('no envía si faltan datos: muestra los errores y enfoca el primer campo', async () => {
    const user = userEvent.setup();
    render(<ContactoView />);
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
    expect(screen.getByText('Ingresa tu nombre')).toBeInTheDocument();
    expect(screen.getByText('Ingresa tu correo')).toBeInTheDocument();
    expect(screen.getByText('Escribe tu mensaje')).toBeInTheDocument();
    expect(screen.getByText('Debes aceptar que te contactemos por correo')).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre completo *')).toHaveFocus();
    expect(leerLista(CLAVE_CONTACTOS)).toHaveLength(0);
  });

  it('con datos válidos guarda el mensaje, muestra el número de seguimiento y limpia el formulario', async () => {
    const user = userEvent.setup();
    render(<ContactoView />);
    await completar(user, { correo: 'Carlos@DuocUC.cl' });
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
    expect(screen.getByText('C-0001')).toBeInTheDocument();
    expect(leerLista(CLAVE_CONTACTOS)[0]).toEqual(expect.objectContaining({
      nombre: 'Carlos Lobos', correo: 'carlos@duocuc.cl', asunto: 'Pagos y mensualidades',
    }));
    expect(screen.getByLabelText('Nombre completo *')).toHaveValue('');
    await user.click(screen.getByRole('button', { name: 'Close alert' }));
    expect(screen.queryByText('C-0001')).not.toBeInTheDocument();
  });

  it('valida el largo mínimo del mensaje', async () => {
    const user = userEvent.setup();
    render(<ContactoView />);
    await completar(user, { mensaje: 'Hola' });
    await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
    expect(screen.getByText('Mínimo 10 caracteres')).toBeInTheDocument();
    expect(screen.getByLabelText('Mensaje *')).toHaveFocus();
  });
});
