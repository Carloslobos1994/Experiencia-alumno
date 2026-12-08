// src/views/publico/ContactoView.jsx
// Formulario de contacto con validacion en tiempo real:
// - <label> asociado a cada campo (controlId), autoComplete y sugerencias con <datalist>.
// - El error aparece bajo el campo apenas el usuario escribe o sale del campo.
// - Al enviar con errores, el foco va al primer campo invalido (useRef dentro de useFormulario).
import { useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { useFormulario } from '../../hooks/useFormulario';
import { correoContacto, largoMaximo, largoMinimo, marcado, requerido } from '../../utils/reglas';
import { guardarContacto } from '../../utils/almacenamiento';
import CampoFormulario from '../../components/molecules/CampoFormulario';

export const ASUNTOS = ['Consulta académica', 'Pagos y mensualidades', 'Problema con mi cuenta', 'Sugerencia'];
const MAX_MENSAJE = 500;

const VALORES_INICIALES = { nombre: '', correo: '', asunto: '', mensaje: '', acepto: false };

export const REGLAS_CONTACTO = {
  nombre: [requerido('Ingresa tu nombre'), largoMinimo(3), largoMaximo(100)],
  correo: [requerido('Ingresa tu correo'), largoMaximo(100), correoContacto()],
  asunto: [requerido('Elige o escribe un asunto'), largoMaximo(80)],
  mensaje: [requerido('Escribe tu mensaje'), largoMinimo(10), largoMaximo(MAX_MENSAJE)],
  acepto: [marcado('Debes aceptar que te contactemos por correo')],
};

function ContactoView() {
  const { valores, registrar, errorDe, validarTodo, reiniciar } = useFormulario(VALORES_INICIALES, REGLAS_CONTACTO);
  const [enviado, setEnviado] = useState(null);

  const enviar = (evento) => {
    evento.preventDefault();
    if (!validarTodo()) {
      return;
    }
    const contacto = guardarContacto({
      nombre: valores.nombre.trim(),
      correo: valores.correo.trim().toLowerCase(),
      asunto: valores.asunto.trim(),
      mensaje: valores.mensaje.trim(),
    });
    setEnviado(contacto);
    reiniciar();
  };

  return (
    <Container className="my-5">
      <Row className="g-4">
        <Col lg={5}>
          <h1 className="titulo-seccion">Contacto</h1>
          <p>¿Tienes dudas sobre tus notas, pagos o tu cuenta? Escríbenos y te responderemos a tu correo.</p>
          <ul className="lista-check">
            <li>Respuesta en un plazo de 48 horas hábiles</li>
            <li>Usa tu correo Duoc UC o Gmail</li>
            <li>Máximo {MAX_MENSAJE} caracteres por mensaje</li>
          </ul>
        </Col>
        <Col lg={7}>
          <Card className="border-0 shadow-sm p-4">
            {enviado && (
              <Alert variant="success" onClose={() => setEnviado(null)} dismissible>
                ¡Mensaje enviado! Tu número de seguimiento es <strong>{enviado.numero}</strong>.
              </Alert>
            )}
            <Form noValidate onSubmit={enviar} aria-label="Formulario de contacto">
              <CampoFormulario id="contactoNombre" etiqueta="Nombre completo *" error={errorDe('nombre')}>
                <Form.Control {...registrar('nombre')} autoComplete="name" maxLength={100} placeholder="Ej: Carlos Lobos" />
              </CampoFormulario>

              <CampoFormulario id="contactoCorreo" etiqueta="Correo electrónico *" error={errorDe('correo')}
                ayuda="Dominios aceptados: @duocuc.cl, @profesorduocuc.cl, @adminduocuc.cl o @gmail.com">
                <Form.Control {...registrar('correo')} type="email" autoComplete="email" maxLength={100}
                  placeholder="nombre@duocuc.cl" />
              </CampoFormulario>

              <CampoFormulario id="contactoAsunto" etiqueta="Asunto *" error={errorDe('asunto')}
                ayuda="Escribe o elige una de las sugerencias">
                <Form.Control {...registrar('asunto')} list="sugerencias-asunto" autoComplete="off" maxLength={80} />
              </CampoFormulario>
              <datalist id="sugerencias-asunto">
                {ASUNTOS.map((asunto) => (
                  <option key={asunto} value={asunto} />
                ))}
              </datalist>

              <CampoFormulario id="contactoMensaje" etiqueta="Mensaje *" error={errorDe('mensaje')}
                maximo={MAX_MENSAJE} valorActual={valores.mensaje}>
                <Form.Control {...registrar('mensaje')} as="textarea" rows={5} placeholder="Cuéntanos en qué te podemos ayudar" />
              </CampoFormulario>

              <Form.Group className="mb-3" controlId="contactoAcepto">
                <Form.Check {...registrar('acepto', { tipo: 'checkbox' })} type="checkbox"
                  label="Acepto que me contacten a este correo" feedback={errorDe('acepto')} feedbackType="invalid" />
              </Form.Group>

              <Button type="submit" variant="primary" className="fw-bold px-4">Enviar mensaje</Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default ContactoView;
