import { beforeEach, describe, expect, it, vi } from 'vitest';
import api from './axiosClient';
import {
  academicoService, authService, encuestasService, finanzasService, mensajesService, usuariosService,
} from './servicios';

vi.mock('./axiosClient', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

// Cada servicio llama al endpoint REST correcto y devuelve solo response.data
describe('api/servicios - una función por endpoint de /api/v1', () => {
  beforeEach(() => {
    for (const metodo of ['get', 'post', 'put', 'patch', 'delete']) {
      api[metodo].mockResolvedValue({ data: { ok: metodo } });
    }
  });

  it('autenticación: login (POST) y me (GET)', async () => {
    await expect(authService.login('a@duocuc.cl', 'clave')).resolves.toEqual({ ok: 'post' });
    expect(api.post).toHaveBeenCalledWith('/auth/login', { email: 'a@duocuc.cl', password: 'clave' });
    await authService.me();
    expect(api.get).toHaveBeenCalledWith('/auth/me');
  });

  it('usuarios: CRUD completo con filtro opcional por rol', async () => {
    await usuariosService.listar('ALUMNO');
    expect(api.get).toHaveBeenLastCalledWith('/usuarios', { params: { rol: 'ALUMNO' } });
    await usuariosService.listar();
    expect(api.get).toHaveBeenLastCalledWith('/usuarios', { params: {} });
    await usuariosService.crear({ nombre: 'X' });
    expect(api.post).toHaveBeenCalledWith('/usuarios', { nombre: 'X' });
    await usuariosService.actualizar(4, { nombre: 'Y' });
    expect(api.put).toHaveBeenCalledWith('/usuarios/4', { nombre: 'Y' });
    await usuariosService.desactivar(4);
    expect(api.delete).toHaveBeenCalledWith('/usuarios/4');
  });

  it('académico: cursos, inscripciones, evaluaciones y notas', async () => {
    await academicoService.cursos();
    expect(api.get).toHaveBeenLastCalledWith('/cursos');
    await academicoService.crearCurso({ codigo: 'DSY1104' });
    expect(api.post).toHaveBeenLastCalledWith('/cursos', { codigo: 'DSY1104' });
    await academicoService.actualizarCurso(1, { codigo: 'DSY' });
    expect(api.put).toHaveBeenLastCalledWith('/cursos/1', { codigo: 'DSY' });
    await academicoService.eliminarCurso(1);
    expect(api.delete).toHaveBeenLastCalledWith('/cursos/1');
    await academicoService.alumnosCurso(1);
    expect(api.get).toHaveBeenLastCalledWith('/cursos/1/alumnos');
    await academicoService.inscribir(1, 4);
    expect(api.post).toHaveBeenLastCalledWith('/cursos/1/inscripciones', { alumnoId: 4 });
    await academicoService.desinscribir(1, 4);
    expect(api.delete).toHaveBeenLastCalledWith('/cursos/1/inscripciones/4');
    await academicoService.proximasEvaluaciones();
    expect(api.get).toHaveBeenLastCalledWith('/evaluaciones/proximas');
    await academicoService.evaluacionesCurso(1);
    expect(api.get).toHaveBeenLastCalledWith('/evaluaciones/curso/1');
    await academicoService.crearEvaluacion({ titulo: 'EP3' });
    expect(api.post).toHaveBeenLastCalledWith('/evaluaciones', { titulo: 'EP3' });
    await academicoService.actualizarEvaluacion(5, { titulo: 'EP3' });
    expect(api.put).toHaveBeenLastCalledWith('/evaluaciones/5', { titulo: 'EP3' });
    await academicoService.eliminarEvaluacion(5);
    expect(api.delete).toHaveBeenLastCalledWith('/evaluaciones/5');
    await academicoService.misNotas();
    expect(api.get).toHaveBeenLastCalledWith('/notas/mis-notas');
    await academicoService.notasEvaluacion(5);
    expect(api.get).toHaveBeenLastCalledWith('/notas/evaluacion/5');
    await academicoService.registrarNota({ valor: 6.5 });
    expect(api.put).toHaveBeenLastCalledWith('/notas', { valor: 6.5 });
  });

  it('finanzas: categorías, cuotas, pago y boletas', async () => {
    await finanzasService.categorias();
    expect(api.get).toHaveBeenLastCalledWith('/categorias');
    await finanzasService.misCuotas();
    expect(api.get).toHaveBeenLastCalledWith('/cuotas/mis-cuotas');
    await finanzasService.cuotas(4);
    expect(api.get).toHaveBeenLastCalledWith('/cuotas', { params: { alumnoId: 4 } });
    await finanzasService.cuotas();
    expect(api.get).toHaveBeenLastCalledWith('/cuotas', { params: {} });
    await finanzasService.crearCuota({ monto: 1 });
    expect(api.post).toHaveBeenLastCalledWith('/cuotas', { monto: 1 });
    await finanzasService.crearLote({ cursoId: 1 });
    expect(api.post).toHaveBeenLastCalledWith('/cuotas/lote', { cursoId: 1 });
    await finanzasService.eliminarCuota(9);
    expect(api.delete).toHaveBeenLastCalledWith('/cuotas/9');
    await finanzasService.pagar([2, 3], 'WEBPAY');
    expect(api.post).toHaveBeenLastCalledWith('/boletas/pagar', { cuotaIds: [2, 3], medioPago: 'WEBPAY' });
    await finanzasService.misBoletas();
    expect(api.get).toHaveBeenLastCalledWith('/boletas/mis-boletas');
    await finanzasService.boletas();
    expect(api.get).toHaveBeenLastCalledWith('/boletas');
  });

  it('mensajes: bandejas, contactos, envío y marcar leído', async () => {
    await mensajesService.recibidos();
    expect(api.get).toHaveBeenLastCalledWith('/mensajes/recibidos');
    await mensajesService.enviados();
    expect(api.get).toHaveBeenLastCalledWith('/mensajes/enviados');
    await mensajesService.noLeidos();
    expect(api.get).toHaveBeenLastCalledWith('/mensajes/no-leidos');
    await mensajesService.contactos();
    expect(api.get).toHaveBeenLastCalledWith('/mensajes/contactos');
    await mensajesService.enviar({ asunto: 'Hola' });
    expect(api.post).toHaveBeenLastCalledWith('/mensajes', { asunto: 'Hola' });
    await mensajesService.marcarLeido(7);
    expect(api.patch).toHaveBeenLastCalledWith('/mensajes/7/leido');
  });

  it('encuestas: listar, responder, resultados, cerrar y eliminar', async () => {
    await encuestasService.listar();
    expect(api.get).toHaveBeenLastCalledWith('/encuestas');
    await encuestasService.pendientes();
    expect(api.get).toHaveBeenLastCalledWith('/encuestas/pendientes');
    await encuestasService.crear({ cursoId: 1 });
    expect(api.post).toHaveBeenLastCalledWith('/encuestas', { cursoId: 1 });
    await encuestasService.responder(3, { claridad: 5 });
    expect(api.post).toHaveBeenLastCalledWith('/encuestas/3/respuestas', { claridad: 5 });
    await encuestasService.resultados(3);
    expect(api.get).toHaveBeenLastCalledWith('/encuestas/3/resultados');
    await encuestasService.cerrar(3);
    expect(api.patch).toHaveBeenLastCalledWith('/encuestas/3/cerrar');
    await encuestasService.eliminar(3);
    expect(api.delete).toHaveBeenLastCalledWith('/encuestas/3');
  });
});
