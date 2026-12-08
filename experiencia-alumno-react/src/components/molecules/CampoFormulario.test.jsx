import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Form } from 'react-bootstrap';
import CampoFormulario from './CampoFormulario';

describe('CampoFormulario - etiqueta, error, ayuda y contador', () => {
  it('asocia la etiqueta al input y muestra la ayuda', () => {
    render(
      <CampoFormulario id="correo" etiqueta="Correo" ayuda="Usa tu correo Duoc UC">
        <Form.Control />
      </CampoFormulario>,
    );
    expect(screen.getByLabelText('Correo')).toBeInTheDocument();
    expect(screen.getByText('Usa tu correo Duoc UC')).toBeInTheDocument();
  });

  it('muestra el mensaje de error bajo el campo solo cuando existe', () => {
    const { rerender } = render(
      <CampoFormulario id="nombre" etiqueta="Nombre">
        <Form.Control />
      </CampoFormulario>,
    );
    expect(screen.queryByText('Ingresa tu nombre')).not.toBeInTheDocument();
    rerender(
      <CampoFormulario id="nombre" etiqueta="Nombre" error="Ingresa tu nombre">
        <Form.Control />
      </CampoFormulario>,
    );
    expect(screen.getByText('Ingresa tu nombre')).toHaveClass('invalid-feedback');
  });

  it('el contador de caracteres se pone rojo al pasar el máximo', () => {
    const { rerender } = render(
      <CampoFormulario id="mensaje" etiqueta="Mensaje" maximo={10} valorActual="hola">
        <Form.Control />
      </CampoFormulario>,
    );
    expect(screen.getByText('4/10')).not.toHaveClass('text-danger');
    rerender(
      <CampoFormulario id="mensaje" etiqueta="Mensaje" maximo={10} valorActual="mensaje demasiado largo">
        <Form.Control />
      </CampoFormulario>,
    );
    expect(screen.getByText('23/10')).toHaveClass('text-danger');
  });

  it('sin valor actual el contador parte en cero', () => {
    render(
      <CampoFormulario id="m" etiqueta="M" maximo={5}>
        <Form.Control />
      </CampoFormulario>,
    );
    expect(screen.getByText('0/5')).toBeInTheDocument();
  });
});
