// ORGANISMO: formulario para crear o editar un usuario (lo usa AdminUsuariosView dentro de un modal).
// Valida en tiempo real: nombre, RUT (sin digito: el sistema lo calcula), correo segun el rol y contrasena.
// - El correo se sugiere solo: primer nombre + dominio del rol (pedro@profesorduocuc.cl).
// - Al editar, el RUT solo se valida si se cambia (se respeta el RUT ya guardado).
import { useEffect, useMemo, useRef } from 'react';
import { Button, Col, Form, Modal, Row } from 'react-bootstrap';
import { useFormulario } from '../../hooks/useFormulario';
import { correoInstitucional, correoSegunRol, cuerpoRutValido, largoMaximo, largoMinimo, requerido, soloLetras } from '../../utils/reglas';
import { DOMINIO_POR_ROL, correoSugerido, cuerpoRut, rutCompleto } from '../../utils/validaciones';
import { NOMBRE_ROL } from '../../utils/permisos';
import AlertaMensaje from '../atoms/AlertaMensaje';
import CampoFormulario from '../molecules/CampoFormulario';

export function reglasUsuario(esEdicion, rutOriginal) {
  const validarRutSiCambia = (valor) =>
    (esEdicion && cuerpoRut(valor) === cuerpoRut(rutOriginal) ? null : cuerpoRutValido()(valor));
  return {
    nombre: [requerido('Ingresa el nombre completo'), largoMinimo(3), largoMaximo(100), soloLetras()],
    rut: [requerido('Ingresa el RUT sin dígito verificador'), validarRutSiCambia],
    email: [requerido('Ingresa el correo institucional'), largoMaximo(100), correoInstitucional(), correoSegunRol()],
    password: esEdicion ? [largoMinimo(8), largoMaximo(64)] : [requerido('Ingresa una contraseña'), largoMinimo(8), largoMaximo(64)],
    fotoUrl: [largoMaximo(255)],
  };
}

function FormularioUsuario({ inicial, error, onCancelar, onGuardar }) {
  const esEdicion = Boolean(inicial.id);
  const reglas = useMemo(() => reglasUsuario(esEdicion, inicial.rut), [esEdicion, inicial.rut]);
  const { valores, setValores, registrar, errorDe, validarTodo } = useFormulario(inicial, reglas);

  // Correo automatico: mientras el administrador no lo escriba a mano, se arma con el nombre y el rol.
  // Al editar, si cambia el rol solo se cambia el dominio.
  const correoManual = useRef(esEdicion);
  useEffect(() => {
    setValores((actual) => {
      let email = actual.email;
      if (!correoManual.current) {
        email = correoSugerido(actual.nombre, actual.rol);
      } else if (esEdicion && actual.email.includes('@') && DOMINIO_POR_ROL[actual.rol]) {
        email = `${actual.email.split('@')[0]}@${DOMINIO_POR_ROL[actual.rol]}`;
      }
      return email === actual.email ? actual : { ...actual, email };
    });
  }, [valores.nombre, valores.rol, esEdicion, setValores]);

  const campoEmail = registrar('email');
  const cambiarEmail = (evento) => {
    correoManual.current = evento.target.value.trim() !== '';
    campoEmail.onChange(evento);
  };
  const vistaPreviaRut = rutCompleto(valores.rut);

  const enviar = (evento) => {
    evento.preventDefault();
    if (validarTodo()) {
      onGuardar(valores);
    }
  };

  return (
    <Form noValidate onSubmit={enviar}>
      <Modal.Body>
        <AlertaMensaje mensaje={error} />
        <Row>
          <Col md={6}>
            <CampoFormulario id="usNombre" etiqueta="Nombre completo *" error={errorDe('nombre')}>
              <Form.Control {...registrar('nombre')} autoComplete="off" maxLength={100} />
            </CampoFormulario>
          </Col>
          <Col md={6}>
            <CampoFormulario id="usRut" etiqueta="RUT (sin dígito verificador) *" error={errorDe('rut')}
              ayuda="Ingresa solo los números: el dígito verificador se calcula automáticamente">
              <Form.Control {...registrar('rut')} placeholder="12345678" inputMode="numeric" autoComplete="off" maxLength={11} />
            </CampoFormulario>
            {vistaPreviaRut && (
              <p className="small mt-n2 mb-3" aria-live="polite">
                RUT completo: <strong>{vistaPreviaRut}</strong>
              </p>
            )}
          </Col>
          <Col md={6}>
            <CampoFormulario id="usEmail" etiqueta="Correo institucional *" error={errorDe('email')}
              ayuda="Se completa con el primer nombre y el dominio del rol">
              <Form.Control {...campoEmail} onChange={cambiarEmail} type="email" autoComplete="off" maxLength={100}
                placeholder="nombre@duocuc.cl" />
            </CampoFormulario>
          </Col>
          <Col md={6}>
            <CampoFormulario id="usPassword" etiqueta={`Contraseña ${esEdicion ? '' : '*'}`} error={errorDe('password')}>
              <Form.Control {...registrar('password')} type="password" autoComplete="new-password" maxLength={64}
                placeholder={esEdicion ? 'Dejar vacío para mantener la actual' : 'Mínimo 8 caracteres'} />
            </CampoFormulario>
          </Col>
          <Col md={4}>
            <Form.Group className="mb-3" controlId="usRol">
              <Form.Label className="fw-semibold">Rol *</Form.Label>
              <Form.Select {...registrar('rol')}>
                {Object.entries(NOMBRE_ROL).map(([valor, texto]) => (
                  <option key={valor} value={valor}>{texto}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group className="mb-3" controlId="usCarrera">
              <Form.Label className="fw-semibold">Carrera</Form.Label>
              <Form.Control {...registrar('carrera')} maxLength={120} />
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group className="mb-3" controlId="usSede">
              <Form.Label className="fw-semibold">Sede</Form.Label>
              <Form.Control {...registrar('sede')} maxLength={120} />
            </Form.Group>
          </Col>
        </Row>
        <CampoFormulario id="usFoto" etiqueta="Foto de perfil (ruta o URL)" error={errorDe('fotoUrl')}>
          <Form.Control {...registrar('fotoUrl')} maxLength={255} placeholder="/avatars/nombre.jpg (vacío = se muestran las iniciales)" />
        </CampoFormulario>
        {esEdicion && (
          <Form.Check {...registrar('activo', { tipo: 'checkbox' })} type="switch" id="usActivo" label="Cuenta activa" />
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onCancelar}>Cancelar</Button>
        <Button type="submit" variant="primary">Guardar</Button>
      </Modal.Footer>
    </Form>
  );
}

export default FormularioUsuario;
