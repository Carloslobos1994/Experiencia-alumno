// MOLECULA: campo de formulario accesible.
// Une <label> con su input (controlId), muestra una ayuda (sugerencia), el mensaje de error
// justo debajo del campo y, si se indica un maximo, un contador de caracteres.
import { Form } from 'react-bootstrap';

function CampoFormulario({ id, etiqueta, error, ayuda, maximo, valorActual, children, className = 'mb-3' }) {
  const largo = (valorActual ?? '').length;
  return (
    <Form.Group className={className} controlId={id}>
      <Form.Label className="fw-semibold">{etiqueta}</Form.Label>
      {children}
      {error && (
        <Form.Control.Feedback type="invalid" className="d-block">
          {error}
        </Form.Control.Feedback>
      )}
      <div className="d-flex justify-content-between">
        {ayuda ? <Form.Text muted>{ayuda}</Form.Text> : <span />}
        {maximo && (
          <Form.Text muted aria-live="polite" className={largo > maximo ? 'text-danger' : undefined}>
            {largo}/{maximo}
          </Form.Text>
        )}
      </div>
    </Form.Group>
  );
}

export default CampoFormulario;
