// MOLECULA: card de una cuota pendiente con su boton para agregar o quitar del carrito.
// Recibe la cuota por props y el estado "enCarrito"; el evento onAlternar lo maneja la vista.
import { Button, Card } from 'react-bootstrap';
import { formatearFecha, formatearPesos } from '../../utils/formato';

function TarjetaCuota({ cuota, enCarrito, onAlternar }) {
  return (
    <Card as="article" className={`tarjeta-cuota h-100 border-0 shadow-sm ${enCarrito ? 'en-carrito' : ''}`}>
      <Card.Body className="d-flex flex-column">
        <p className="small text-muted mb-1">{cuota.categoriaNombre}</p>
        <Card.Title as="h3" className="h6 fw-bold">{cuota.concepto}</Card.Title>
        <p className="small text-muted mb-2">Vence el {formatearFecha(cuota.vencimiento)}</p>
        <p className="monto-cuota fw-bold mb-3">{formatearPesos(cuota.monto)}</p>
        <Button
          className="mt-auto fw-semibold"
          variant={enCarrito ? 'outline-danger' : 'primary'}
          onClick={() => onAlternar(cuota)}
          aria-pressed={enCarrito}
        >
          {enCarrito ? 'Quitar del carrito' : 'Agregar al carrito'}
        </Button>
      </Card.Body>
    </Card>
  );
}

export default TarjetaCuota;
