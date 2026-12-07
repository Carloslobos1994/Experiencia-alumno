import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import BadgeEstado from './BadgeEstado';
import BadgeRol from './BadgeRol';
import AlertaMensaje from './AlertaMensaje';
import Cargando from './Cargando';

describe('Átomos - etiquetas, alertas y carga', () => {
  it('BadgeEstado traduce el estado y usa un color por defecto para estados desconocidos', () => {
    const { rerender } = render(<BadgeEstado estado="PENDIENTE" />);
    expect(screen.getByText('Pendiente')).toHaveClass('bg-warning');
    rerender(<BadgeEstado estado="OTRO" />);
    expect(screen.getByText('OTRO')).toHaveClass('bg-light');
  });

  it('BadgeRol muestra el nombre del rol o el valor si no lo conoce', () => {
    const { rerender } = render(<BadgeRol rol="PROFESOR" />);
    expect(screen.getByText('Profesor')).toHaveClass('bg-info');
    rerender(<BadgeRol rol="INVITADO" />);
    expect(screen.getByText('INVITADO')).toHaveClass('bg-secondary');
  });

  it('AlertaMensaje no muestra nada sin mensaje', () => {
    const { container } = render(<AlertaMensaje mensaje={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('Cargando muestra el texto indicado', () => {
    render(<Cargando texto="Cargando cuotas..." />);
    expect(screen.getByText('Cargando cuotas...')).toBeInTheDocument();
  });
});
