import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Form } from 'react-bootstrap';
import { useFormulario } from './useFormulario';
import { largoMinimo, marcado, requerido } from '../utils/reglas';

const REGLAS = { nombre: [requerido('Falta el nombre'), largoMinimo(3)], acepto: [marcado('Acepta los términos')] };

// Componente de prueba que usa el hook igual que un formulario real
function FormularioPrueba({ onEnviar }) {
  const { valores, registrar, errorDe, validarTodo, reiniciar, esValido } = useFormulario({ nombre: '', acepto: false }, REGLAS);
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (validarTodo()) {
          onEnviar(valores);
        }
      }}
    >
      <label htmlFor="nombre">Nombre</label>
      <Form.Control id="nombre" {...registrar('nombre')} />
      <span>{errorDe('nombre')}</span>
      <Form.Check id="acepto" label="Acepto" {...registrar('acepto', { tipo: 'checkbox' })} />
      <span>{errorDe('acepto')}</span>
      <span>{esValido ? 'formulario válido' : 'formulario con errores'}</span>
      <button type="submit">Enviar</button>
      <button type="button" onClick={() => reiniciar()}>Limpiar</button>
    </form>
  );
}

describe('hooks/useFormulario - validación en tiempo real', () => {
  it('no muestra errores hasta que el usuario toca el campo', () => {
    render(<FormularioPrueba onEnviar={vi.fn()} />);
    expect(screen.queryByText('Falta el nombre')).not.toBeInTheDocument();
    expect(screen.getByText('formulario con errores')).toBeInTheDocument();
  });

  it('valida mientras se escribe y marca el campo como inválido', async () => {
    const user = userEvent.setup();
    render(<FormularioPrueba onEnviar={vi.fn()} />);
    await user.type(screen.getByLabelText('Nombre'), 'Ca');
    expect(screen.getByText('Mínimo 3 caracteres')).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre')).toHaveClass('is-invalid');
    await user.type(screen.getByLabelText('Nombre'), 'r');
    expect(screen.queryByText('Mínimo 3 caracteres')).not.toBeInTheDocument();
  });

  it('al salir del campo vacío (blur) muestra el error de obligatorio', async () => {
    const user = userEvent.setup();
    render(<FormularioPrueba onEnviar={vi.fn()} />);
    await user.click(screen.getByLabelText('Nombre'));
    await user.tab();
    expect(screen.getByText('Falta el nombre')).toBeInTheDocument();
  });

  it('al enviar con errores muestra todos y pone el foco en el primer campo inválido', async () => {
    const user = userEvent.setup();
    const onEnviar = vi.fn();
    render(<FormularioPrueba onEnviar={onEnviar} />);
    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(screen.getByText('Falta el nombre')).toBeInTheDocument();
    expect(screen.getByText('Acepta los términos')).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre')).toHaveFocus();
    expect(onEnviar).not.toHaveBeenCalled();
  });

  it('con todo válido envía los valores, incluido el checkbox', async () => {
    const user = userEvent.setup();
    const onEnviar = vi.fn();
    render(<FormularioPrueba onEnviar={onEnviar} />);
    await user.type(screen.getByLabelText('Nombre'), 'Carlos');
    await user.click(screen.getByLabelText('Acepto'));
    expect(screen.getByText('formulario válido')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(onEnviar).toHaveBeenCalledWith({ nombre: 'Carlos', acepto: true });
  });

  it('reiniciar vuelve a los valores iniciales y oculta los errores', async () => {
    const user = userEvent.setup();
    render(<FormularioPrueba onEnviar={vi.fn()} />);
    await user.type(screen.getByLabelText('Nombre'), 'Ca');
    await user.click(screen.getByRole('button', { name: 'Limpiar' }));
    expect(screen.getByLabelText('Nombre')).toHaveValue('');
    expect(screen.queryByText('Mínimo 3 caracteres')).not.toBeInTheDocument();
  });
});
