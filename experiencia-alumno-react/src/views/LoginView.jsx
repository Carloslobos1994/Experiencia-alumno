// src/views/LoginView.jsx
// Inicio de sesion real contra el backend (POST /api/v1/auth/login con JWT).
// Validacion en el navegador: el error aparece bajo cada campo mientras se escribe
// (useFormulario) y, al enviar, ademas se muestra un aviso general.
import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { validarCorreoInstitucional } from '../utils/validaciones';
import { useFormulario } from '../hooks/useFormulario';
import { correoInstitucional, largoMaximo, requerido } from '../utils/reglas';
import { mensajeError } from '../utils/errores';
import { rutaInicio } from '../utils/permisos';
import AlertaMensaje from '../components/atoms/AlertaMensaje';
import logoDuoc from '../assets/logoduoc.png';

// Cuentas de demostracion (contrasena: Duoc2026!)
const CUENTAS_DEMO = [
  { rol: 'Alumno', email: 'carlos@duocuc.cl' },
  { rol: 'Profesor', email: 'mario@profesorduocuc.cl' },
  { rol: 'Finanzas', email: 'maria@adminduocuc.cl' },
];

export const REGLAS_LOGIN = {
  email: [requerido('Ingresa tu correo institucional'), largoMaximo(100), correoInstitucional()],
  password: [requerido('Ingresa tu contraseña'), largoMaximo(64)],
};

function LoginView() {
  const { login, usuario } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();

  const { valores, setValores, registrar, errorDe, validarTodo } = useFormulario({ email: '', password: '' }, REGLAS_LOGIN);
  const { email, password } = valores;
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // Si ya hay sesion activa (por ejemplo, tras recargar), no se muestra el login
  if (usuario) {
    return <Navigate to={rutaInicio(usuario.rol)} replace />;
  }

  const iniciarSesion = async (evento) => {
    evento.preventDefault();
    setError(null);
    validarTodo();

    if (!validarCorreoInstitucional(email)) {
      setError('Acceso restringido: debe ingresar con su correo institucional Duoc UC');
      return;
    }
    if (!password) {
      setError('Debe ingresar su contraseña');
      return;
    }

    setEnviando(true);
    try {
      const usuarioLogueado = await login(email, password);
      const destino = ubicacion.state?.desde ?? rutaInicio(usuarioLogueado.rol);
      navegar(destino, { replace: true });
    } catch (e) {
      setError(mensajeError(e, 'No fue posible iniciar sesión'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="seccion" aria-labelledby="titulo-login">
      <div className="container" style={{ maxWidth: '420px' }}>
        <div className="card shadow-sm border-0 p-4 rounded-3 text-center">
          <h1 id="titulo-login" className="h3 text-primary fw-bold mb-4">Iniciar sesión</h1>

          <AlertaMensaje mensaje={error} />

          <Form onSubmit={iniciarSesion} noValidate>
            <Form.Group className="mb-3 text-start" controlId="usuario">
              <Form.Label className="fw-semibold">Correo Institucional</Form.Label>
              <Form.Control {...registrar('email')} type="email" placeholder="nombre@duocuc.cl"
                autoComplete="username" maxLength={100} />
              <Form.Control.Feedback type="invalid">{errorDe('email')}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3 text-start" controlId="password">
              <Form.Label className="fw-semibold">Contraseña</Form.Label>
              <Form.Control {...registrar('password')} type="password" autoComplete="current-password" maxLength={64} />
              <Form.Control.Feedback type="invalid">{errorDe('password')}</Form.Control.Feedback>
            </Form.Group>

            <Button type="submit" variant="primary" className="w-100 fw-bold mt-2" disabled={enviando}>
              {enviando ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </Form>

          <div className="mt-4 pt-2">
            <img src={logoDuoc} alt="Logo Duoc UC" className="img-fluid" style={{ maxHeight: '38px', objectFit: 'contain' }} />
          </div>
        </div>

        <details className="mt-3 small text-muted">
          <summary>Cuentas de demostración</summary>
          <p className="mb-1 mt-2">Contraseña: <code>Duoc2026!</code></p>
          {CUENTAS_DEMO.map((cuenta) => (
            <Button key={cuenta.email} variant="link" size="sm" className="p-0 d-block"
              onClick={() => setValores((actual) => ({ ...actual, email: cuenta.email }))}>
              {cuenta.rol}: {cuenta.email}
            </Button>
          ))}
        </details>
      </div>
    </section>
  );
}

export default LoginView;
