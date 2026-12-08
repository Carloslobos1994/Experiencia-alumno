import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import App from './App';
import { useAuth } from './hooks/useAuth';

vi.mock('./hooks/useAuth', () => ({ useAuth: vi.fn() }));
// Todos los servicios responden listas vacias (cada vista tiene sus propias pruebas con datos)
vi.mock('./api/servicios', () => {
  const servicio = () => new Proxy({}, { get: (_, nombre) => (nombre === 'noLeidos' ? () => Promise.resolve({ noLeidos: 0 }) : () => Promise.resolve([])) });
  return {
    authService: servicio(), usuariosService: servicio(), academicoService: servicio(),
    finanzasService: servicio(), mensajesService: servicio(), encuestasService: servicio(),
  };
});

const SESION = {
  ALUMNO: { id: 4, nombre: 'Carlos Lobos', rol: 'ALUMNO', carrera: 'Analista Programador' },
  PROFESOR: { id: 2, nombre: 'Mario Huerta', rol: 'PROFESOR' },
  ADMIN: { id: 1, nombre: 'María Finanzas', rol: 'ADMIN' },
};

function renderizar(ruta, usuario = null) {
  useAuth.mockReturnValue({ usuario, verificando: false, logout: vi.fn(), login: vi.fn() });
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App - rutas públicas y privadas (React Router)', () => {
  it.each([
    ['/', 'Todo tu semestre en un solo portal'],
    ['/nosotros', 'Nosotros'],
    ['/noticias', 'Noticias'],
    ['/noticias/notas-en-tiempo-real', 'Revisa tus notas apenas el profesor las registra'],
    ['/contacto', 'Contacto'],
    ['/login', 'Iniciar sesión'],
  ])('la ruta pública %s se ve sin iniciar sesión', (ruta, titulo) => {
    renderizar(ruta);
    expect(screen.getByRole('heading', { level: 1, name: titulo })).toBeInTheDocument();
    expect(document.querySelector('header nav')).toBeInTheDocument(); // encabezado público con menú
  });

  it('una ruta privada sin sesión redirige al login', () => {
    renderizar('/alumno/mensualidades');
    expect(screen.getByRole('heading', { level: 1, name: 'Iniciar sesión' })).toBeInTheDocument();
  });

  it('/portal envía a cada usuario al inicio de su rol', async () => {
    renderizar('/portal', SESION.PROFESOR);
    expect(await screen.findByText('Mis Cursos')).toBeInTheDocument();
  });

  it.each([
    ['/alumno', SESION.ALUMNO, /Panel del Alumno/i],
    ['/alumno/cursos', SESION.ALUMNO, /Asignaturas Inscritas/i],
    ['/alumno/mensualidades', SESION.ALUMNO, /Estado de Mensualidades/i],
    ['/alumno/carrito', SESION.ALUMNO, /Mi carrito/i],
    ['/alumno/pago/rechazado', SESION.ALUMNO, /No se pudo realizar el pago/i],
    ['/alumno/encuestas', SESION.ALUMNO, /Encuesta Docente/i],
    ['/alumno/proyectos', SESION.ALUMNO, /Portafolio de Proyectos/i],
    ['/profesor/cursos', SESION.PROFESOR, /Mis Cursos/i],
    ['/profesor/encuestas', SESION.PROFESOR, /Encuesta Docente/i],
    ['/admin/usuarios', SESION.ADMIN, /Gestión de Usuarios/i],
    ['/admin/cursos', SESION.ADMIN, /Gestión de Cursos/i],
    ['/admin/finanzas', SESION.ADMIN, /Finanzas/i],
    ['/admin/encuestas', SESION.ADMIN, /Encuesta Docente/i],
    ['/mensajes', SESION.PROFESOR, /Mensajes/i],
  ])('%s carga su vista para el rol correspondiente', async (ruta, usuario, titulo) => {
    renderizar(ruta, usuario);
    expect((await screen.findAllByText(titulo))[0]).toBeInTheDocument();
  });

  it('un alumno que entra a una ruta de administración ve la página 403', async () => {
    renderizar('/admin/usuarios', SESION.ALUMNO);
    expect(await screen.findByText('Acceso no autorizado')).toBeInTheDocument();
  });

  it('una ruta inexistente muestra la página 404', () => {
    renderizar('/no-existe');
    expect(screen.getByText('404')).toBeInTheDocument();
  });
});
