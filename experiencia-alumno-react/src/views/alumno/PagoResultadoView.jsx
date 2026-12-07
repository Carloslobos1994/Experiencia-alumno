// src/views/alumno/PagoResultadoView.jsx
// Resultado del pago: /alumno/pago/exitoso o /alumno/pago/rechazado.
// useParams lee el resultado de la URL y useLocation trae la boleta (o el error) enviada al navegar.
import { Alert, Button, Card, Container, Table } from 'react-bootstrap';
import { Link, useLocation, useParams } from 'react-router-dom';
import { formatearFechaHora, formatearPesos } from '../../utils/formato';

function PagoResultadoView() {
  const { resultado } = useParams();
  const { state } = useLocation();
  const exitoso = resultado === 'exitoso';
  const boleta = state?.boleta;

  if (!exitoso) {
    return (
      <Container className="my-5" style={{ maxWidth: '640px' }}>
        <Card className="border-0 shadow-sm p-4 text-center">
          <h1 className="h3 fw-bold text-danger">No se pudo realizar el pago</h1>
          <p className="text-muted">Tus cuotas siguen en el carrito, puedes intentarlo nuevamente.</p>
          <Alert variant="danger">{state?.mensaje ?? 'El pago fue rechazado.'}</Alert>
          <div className="d-flex justify-content-center gap-2">
            <Button as={Link} to="/alumno/carrito" variant="primary">Volver al carrito</Button>
            <Button as={Link} to="/alumno/mensualidades" variant="outline-secondary">Ir a mensualidades</Button>
          </div>
        </Card>
      </Container>
    );
  }

  return (
    <Container className="my-5" style={{ maxWidth: '720px' }}>
      <Card className="border-0 shadow-sm p-4">
        <h1 className="h3 fw-bold text-success text-center">¡Pago realizado con éxito!</h1>
        {boleta ? (
          <>
            <p className="text-center text-muted">
              Boleta <strong>{boleta.numero}</strong> · {formatearFechaHora(boleta.fecha)} · {boleta.medioPago}
            </p>
            <Table className="align-middle">
              <thead className="table-light">
                <tr>
                  <th>Detalle</th>
                  <th className="text-end">Monto</th>
                </tr>
              </thead>
              <tbody>
                {(boleta.detalles ?? []).map((detalle) => (
                  <tr key={`${detalle.cuotaId ?? ''}-${detalle.concepto}`}>
                    <td>{detalle.concepto}</td>
                    <td className="text-end">{formatearPesos(detalle.monto)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th>Total pagado</th>
                  <th className="text-end">{formatearPesos(boleta.total)}</th>
                </tr>
              </tfoot>
            </Table>
          </>
        ) : (
          <p className="text-center text-muted">Puedes revisar tu boleta en la sección Mensualidades.</p>
        )}
        <div className="text-center">
          <Button as={Link} to="/alumno/mensualidades" variant="primary">Volver a mensualidades</Button>
        </div>
      </Card>
    </Container>
  );
}

export default PagoResultadoView;
