import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import FormularioUsuario, { reglasUsuario } from './FormularioUsuario';

const NUEVO = { nombre: '', rut: '', email: '', password: '', rol: 'ALUMNO', carrera: 'Analista Programador', sede: 'Plaza Oeste', activo: true, fotoUrl: '' };
// Al editar, AdminUsuariosView entrega el RUT sin digito (cuerpo) y el RUT guardado en rutOriginal
const EXISTENTE = { ...NUEVO, id: 4, nombre: 'Carlos Lobos', rut: '12345678', rutOriginal: '12.345.678-5', email: 'carlos@duocuc.cl' };

const RUT = 'RUT (sin dígito verificador) *';

describe('FormularioUsuario - validación del mantenedor de usuarios', () => {
  it('el RUT se ingresa sin dígito: el sistema lo calcula y completa con 0 si es menor a 10 millones', async () => {
    const user = userEvent.setup();
    render(<FormularioUsuario inicial={NUEVO} onCancelar={vi.fn()} onGuardar={vi.fn()} />);
    await user.type(screen.getByLabelText(RUT), '10888999');
    expect(screen.getByText('10.888.999-3')).toBeInTheDocument();
    await user.clear(screen.getByLabelText(RUT));
    await user.type(screen.getByLabelText(RUT), '1088899');
    expect(screen.getByText('01.088.899-9')).toBeInTheDocument();
    await user.clear(screen.getByLabelText(RUT));
    await user.type(screen.getByLabelText(RUT), '12345');
    expect(screen.getByText(/solo los 7 u 8 números/i)).toBeInTheDocument();
    expect(screen.queryByText(/RUT completo/)).not.toBeInTheDocument();
  });

  it('el correo se completa con el primer nombre y el dominio del rol', async () => {
    const user = userEvent.setup();
    render(<FormularioUsuario inicial={NUEVO} onCancelar={vi.fn()} onGuardar={vi.fn()} />);
    await user.type(screen.getByLabelText('Nombre completo *'), 'Pedro Soto');
    expect(screen.getByLabelText('Correo institucional *')).toHaveValue('pedro@duocuc.cl');
    await user.selectOptions(screen.getByLabelText('Rol *'), 'PROFESOR');
    expect(screen.getByLabelText('Correo institucional *')).toHaveValue('pedro@profesorduocuc.cl');
    await user.selectOptions(screen.getByLabelText('Rol *'), 'ADMIN');
    expect(screen.getByLabelText('Correo institucional *')).toHaveValue('pedro@adminduocuc.cl');
  });

  it('el nombre no acepta correos, números ni símbolos', async () => {
    const user = userEvent.setup();
    render(<FormularioUsuario inicial={NUEVO} onCancelar={vi.fn()} onGuardar={vi.fn()} />);
    await user.type(screen.getByLabelText('Nombre completo *'), 'pedro@duocuc.cl');
    expect(screen.getByText('Usa solo letras y espacios (sin números ni símbolos)')).toBeInTheDocument();
  });

  it('si el correo no corresponde al rol muestra el error', async () => {
    const user = userEvent.setup();
    render(<FormularioUsuario inicial={NUEVO} onCancelar={vi.fn()} onGuardar={vi.fn()} />);
    await user.selectOptions(screen.getByLabelText('Rol *'), 'PROFESOR');
    await user.type(screen.getByLabelText('Correo institucional *'), 'pedro@duocuc.cl');
    expect(screen.getByText('Para este rol el correo debe terminar en @profesorduocuc.cl')).toBeInTheDocument();
  });

  it('no deja guardar con campos inválidos y enfoca el primero', async () => {
    const user = userEvent.setup();
    const onGuardar = vi.fn();
    render(<FormularioUsuario inicial={NUEVO} onCancelar={vi.fn()} onGuardar={onGuardar} />);
    await user.type(screen.getByLabelText('Correo institucional *'), 'angelo@gmail.com');
    await user.type(screen.getByLabelText('Contraseña *'), '123');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(onGuardar).not.toHaveBeenCalled();
    expect(screen.getByText('Ingresa el nombre completo')).toBeInTheDocument();
    expect(screen.getByText('Ingresa el RUT sin dígito verificador')).toBeInTheDocument();
    expect(screen.getByText(/usa un correo institucional/i)).toBeInTheDocument();
    expect(screen.getByText('Mínimo 8 caracteres')).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre completo *')).toHaveFocus();
  });

  it('al editar, el RUT guardado no se vuelve a validar y la contraseña es opcional', async () => {
    const user = userEvent.setup();
    const onGuardar = vi.fn();
    render(<FormularioUsuario inicial={EXISTENTE} onCancelar={vi.fn()} onGuardar={onGuardar} />);
    expect(screen.getByLabelText('Correo institucional *')).toHaveValue('carlos@duocuc.cl');
    await user.click(screen.getByLabelText('Cuenta activa'));
    await user.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(onGuardar).toHaveBeenCalledWith(expect.objectContaining({ rut: '12345678', password: '', activo: false }));
  });

  it('al editar, si cambia el rol solo cambia el dominio del correo', async () => {
    const user = userEvent.setup();
    render(<FormularioUsuario inicial={EXISTENTE} onCancelar={vi.fn()} onGuardar={vi.fn()} />);
    await user.selectOptions(screen.getByLabelText('Rol *'), 'PROFESOR');
    expect(screen.getByLabelText('Correo institucional *')).toHaveValue('carlos@profesorduocuc.cl');
  });

  it('el botón Cancelar avisa al componente padre', async () => {
    const onCancelar = vi.fn();
    render(<FormularioUsuario inicial={NUEVO} error="Error del servidor" onCancelar={onCancelar} onGuardar={vi.fn()} />);
    expect(screen.getByText('Error del servidor')).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onCancelar).toHaveBeenCalled();
  });

  it('reglasUsuario: al editar, un RUT distinto al original sí se valida', () => {
    const reglas = reglasUsuario(true, '12345678');
    const validarRut = (valor) => reglas.rut.map((r) => r(valor)).find(Boolean) ?? null;
    expect(validarRut('12.345.678')).toBeNull();
    expect(validarRut('12-3')).toMatch(/solo los 7 u 8 números/i);
  });
});
