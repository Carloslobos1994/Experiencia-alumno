// PRUEBA EN NAVEGADOR REAL (Chromium): sesion JWT al recargar y restriccion por rol.
// Usa el sessionStorage real de Chromium y el AuthProvider real; solo se simula el backend (/auth/me).
import 'bootstrap/dist/css/bootstrap.min.css';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthProvider';
import RutaProtegida from './RutaProtegida';
import NoAutorizadoView from '../views/NoAutorizadoView';
import { authService } from '../api/servicios';
import { CLAVE_SESION } from '../utils/sesion';

vi.mock('../api/servicios', () => ({ authService: { me: vi.fn(), login: vi.fn() } }));

const ALUMNO = { id: 4, nombre: 'Carlos Lobos', rol: 'ALUMNO' };

/** Token JWT de prueba (solo se lee su fecha de expiracion "exp"). */
function tokenConExpiracion(segundos) {
  const base64 = (objeto) => btoa(JSON.stringify(objeto)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${base64({ alg: 'HS384' })}.${base64({ sub: 'carlos@duocuc.cl', exp: Math.floor(Date.now() / 1000) + segundos })}.firma`;
}

function guardarSesionDePrueba(usuario) {
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify({
    accessToken: tokenConExpiracion(900), refreshToken: tokenConExpiracion(7 * 24 * 3600), usuario,
  }));
}

function montarApp(ruta) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[ruta]}>
        <Routes>
          <Route path="/login" element={<p>Pantalla de login</p>} />
          <Route path="/no-autorizado" element={<NoAutorizadoView />} />
          <Route element={<RutaProtegida roles={['ALUMNO']} />}>
            <Route path="/alumno" element={<h1>Panel del Alumno</h1>} />
          </Route>
          <Route element={<RutaProtegida roles={['ADMIN']} />}>
            <Route path="/admin/usuarios" element={<h1>Gestión de Usuarios</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe('Sesión y roles en Chromium', () => {
  beforeEach(() => {
    authService.me.mockResolvedValue(ALUMNO);
  });

  it('la sesión guardada en sessionStorage sobrevive a recargar la página', async () => {
    guardarSesionDePrueba(ALUMNO);
    const app = montarApp('/alumno');
    expect(await screen.findByRole('heading', { name: 'Panel del Alumno' })).toBeVisible();

    app.unmount(); // "recargar": se destruye la app y se vuelve a montar con el mismo sessionStorage
    montarApp('/alumno');
    expect(await screen.findByRole('heading', { name: 'Panel del Alumno' })).toBeVisible();
    expect(authService.me).toHaveBeenCalledTimes(2);
    expect(JSON.parse(sessionStorage.getItem(CLAVE_SESION)).usuario.nombre).toBe('Carlos Lobos');
  });

  it('sin sesión, una ruta privada lleva al login', async () => {
    montarApp('/alumno');
    expect(await screen.findByText('Pantalla de login')).toBeVisible();
  });

  it('un ALUMNO que escribe la URL de Administración ve la página 403', async () => {
    guardarSesionDePrueba(ALUMNO);
    montarApp('/admin/usuarios');
    expect(await screen.findByRole('heading', { name: '403' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Gestión de Usuarios' })).not.toBeInTheDocument();
  });
});
