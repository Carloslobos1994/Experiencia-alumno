import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { adjuntarToken, esRutaPublica } from './axiosClient';
import { guardarSesion } from '../utils/sesion';

describe('api/axiosClient - interceptor de autenticación', () => {
  beforeEach(() => sessionStorage.clear());

  it('agrega el header Authorization cuando hay sesión', () => {
    guardarSesion({ accessToken: 'token-123', refreshToken: 'r', usuario: { id: 1 } });
    const config = adjuntarToken({ headers: {} });
    expect(config.headers.Authorization).toBe('Bearer token-123');
  });

  it('no agrega el header si no hay sesión', () => {
    const config = adjuntarToken({ headers: {} });
    expect(config.headers.Authorization).toBeUndefined();
  });

  it('login y refresh no intentan renovar el token (evita bucles)', () => {
    expect(esRutaPublica('/auth/login')).toBe(true);
    expect(esRutaPublica('/auth/refresh')).toBe(true);
    expect(esRutaPublica('/auth/me')).toBe(false);
    expect(esRutaPublica('/cuotas/mis-cuotas')).toBe(false);
  });
});

describe('api/axiosClient - renovación automática del token (interceptor de respuesta)', () => {
  // Un adaptador falso reemplaza la red: responde según lo que necesita cada prueba
  let respuestas;
  let originalAdapter;

  const error401 = (config) => Object.assign(new Error('401'), { config, response: { status: 401, data: {}, headers: {}, config } });

  beforeEach(async () => {
    const { default: api } = await import('./axiosClient');
    originalAdapter = api.defaults.adapter;
    respuestas = [];
    api.defaults.adapter = (config) => {
      const siguiente = respuestas.shift();
      return siguiente(config);
    };
    sessionStorage.clear();
  });

  afterEach(async () => {
    const { default: api } = await import('./axiosClient');
    api.defaults.adapter = originalAdapter;
    vi.restoreAllMocks();
  });

  it('si responde 401, renueva el token con el refreshToken y reintenta con el token nuevo', async () => {
    const { default: api } = await import('./axiosClient');
    const { default: axios } = await import('axios');
    guardarSesion({ accessToken: 'viejo', refreshToken: 'refresh-1', usuario: { id: 4 } });
    const refresh = vi.spyOn(axios, 'post').mockResolvedValue({ data: { accessToken: 'nuevo', refreshToken: 'refresh-2', usuario: { id: 4 } } });
    const vistos = [];
    respuestas.push((config) => Promise.reject(error401(config)));
    respuestas.push((config) => {
      vistos.push(config.headers.Authorization);
      return Promise.resolve({ data: { ok: true }, status: 200, headers: {}, config });
    });

    const respuesta = await api.get('/cuotas/mis-cuotas');
    expect(respuesta.data).toEqual({ ok: true });
    expect(refresh).toHaveBeenCalledWith('/api/v1/auth/refresh', { refreshToken: 'refresh-1' });
    expect(vistos).toEqual(['Bearer nuevo']);
    expect(JSON.parse(sessionStorage.getItem('experiencia-alumno-sesion')).accessToken).toBe('nuevo');
  });

  it('si el refresh falla, cierra la sesión y avisa con el evento "sesion-expirada"', async () => {
    const { default: api, EVENTO_SESION_EXPIRADA } = await import('./axiosClient');
    const { default: axios } = await import('axios');
    guardarSesion({ accessToken: 'viejo', refreshToken: 'vencido', usuario: { id: 4 } });
    vi.spyOn(axios, 'post').mockRejectedValue(new Error('refresh vencido'));
    const escuchar = vi.fn();
    window.addEventListener(EVENTO_SESION_EXPIRADA, escuchar);
    respuestas.push((config) => Promise.reject(error401(config)));

    await expect(api.get('/notas/mis-notas')).rejects.toThrow('401');
    expect(escuchar).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem('experiencia-alumno-sesion')).toBeNull();
    window.removeEventListener(EVENTO_SESION_EXPIRADA, escuchar);
  });

  it('sin refreshToken guardado no intenta renovar y cierra la sesión', async () => {
    const { default: api } = await import('./axiosClient');
    const { default: axios } = await import('axios');
    const refresh = vi.spyOn(axios, 'post');
    respuestas.push((config) => Promise.reject(error401(config)));
    await expect(api.get('/cursos')).rejects.toThrow('401');
    expect(refresh).not.toHaveBeenCalled();
  });

  it('un 401 del login no intenta renovar (credenciales incorrectas)', async () => {
    const { default: api } = await import('./axiosClient');
    const { default: axios } = await import('axios');
    const refresh = vi.spyOn(axios, 'post');
    respuestas.push((config) => Promise.reject(error401(config)));
    await expect(api.post('/auth/login', {})).rejects.toThrow('401');
    expect(refresh).not.toHaveBeenCalled();
  });

  it('otros errores (por ejemplo 403) se rechazan sin renovar', async () => {
    const { default: api } = await import('./axiosClient');
    respuestas.push((config) => Promise.reject(Object.assign(new Error('403'), { config, response: { status: 403, data: {}, headers: {}, config } })));
    await expect(api.get('/usuarios')).rejects.toThrow('403');
  });

  it('varias peticiones con 401 al mismo tiempo comparten un solo refresh', async () => {
    const { default: api } = await import('./axiosClient');
    const { default: axios } = await import('axios');
    guardarSesion({ accessToken: 'viejo', refreshToken: 'r', usuario: { id: 4 } });
    const refresh = vi.spyOn(axios, 'post').mockResolvedValue({ data: { accessToken: 'nuevo', refreshToken: 'r2', usuario: { id: 4 } } });
    const ok = (config) => Promise.resolve({ data: config.url, status: 200, headers: {}, config });
    respuestas.push((c) => Promise.reject(error401(c)), (c) => Promise.reject(error401(c)), ok, ok);
    const [a, b] = await Promise.all([api.get('/a'), api.get('/b')]);
    expect([a.data, b.data].sort()).toEqual(['/a', '/b']);
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});

describe('api/axiosClient - configuración sin headers', () => {
  it('crea el objeto headers si la petición no lo trae', () => {
    guardarSesion({ accessToken: 'token-xyz', refreshToken: 'r', usuario: { id: 1 } });
    expect(adjuntarToken({}).headers.Authorization).toBe('Bearer token-xyz');
  });
});
