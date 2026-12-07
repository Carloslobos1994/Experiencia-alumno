// src/views/alumno/CarritoView.jsx
// Checkout del carrito de mensualidades. Flujo completo de la compra:
// clic en "Confirmar pago" -> evento onSubmit -> metodo pagar() -> finanzasService.pagar (Axios)
// -> POST /api/v1/boletas/pagar -> el backend responde la boleta en JSON -> se vacia el carrito
// -> navegamos a la pagina de pago exitoso, que muestra la boleta. Si falla, vamos a pago rechazado.
import { useState } from 'react';
import { Button, Card, Col, Container, Form, Row, Table } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useCarrito } from '../../hooks/useCarrito';
import { finanzasService } from '../../api/servicios';
import { mensajeError } from '../../utils/errores';
import { formatearFecha, formatearPesos } from '../../utils/formato';
import EncabezadoPagina from '../../components/molecules/EncabezadoPagina';

export const MEDIOS_PAGO = [
  { valor: 'WEBPAY', texto: 'Webpay' },
  { valor: 'DEBITO', texto: 'Débito' },
  { valor: 'CREDITO', texto: 'Crédito' },
  { valor: 'TRANSFERENCIA', texto: 'Transferencia' },
];

function CarritoView() {
  const carrito = useCarrito();
  const navegar = useNavigate();
  const [medioPago, setMedioPago] = useState('');
  const [intentoEnviar, setIntentoEnviar] = useState(false);
  const [pagando, setPagando] = useState(false);

  const medioInvalido = intentoEnviar && !medioPago;

  const pagar = async (evento) => {
    evento.preventDefault();
    setIntentoEnviar(true);
    if (!medioPago) {
      return;
    }
    const ids = carrito.items.map((item) => item.id);
    setPagando(true);
    try {
      const boleta = await finanzasService.pagar(ids, medioPago);
      carrito.quitarVarios(ids);
      navegar('/alumno/pago/exitoso', { state: { boleta } });
    } catch (e) {
      navegar('/alumno/pago/rechazado', { state: { mensaje: mensajeError(e, 'No fue posible realizar el pago') } });
    } finally {
      setPagando(false);
    }
  };

  if (carrito.cantidad === 0) {
    return (
      <Container className="my-4">
        <EncabezadoPagina titulo="Mi carrito" subtitulo="Cuotas seleccionadas para pagar" />
        <Card className="border-0 shadow-sm p-4 text-center">
          <p className="mb-3">Tu carrito está vacío.</p>
          <div>
            <Button as={Link} to="/alumno/mensualidades" variant="primary">Ver mis mensualidades</Button>
          </div>
        </Card>
      </Container>
    );
  }

  return (
    <Container className="my-4">
      <EncabezadoPagina titulo="Mi carrito" subtitulo="Revisa las cuotas y confirma el pago" />
      <Row className="g-4">
        <Col lg={8}>
          <Card className="border-0 shadow-sm p-3">
            <Table responsive className="align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Concepto</th>
                  <th>Vencimiento</th>
                  <th className="text-end">Monto</th>
                  <th className="text-end">Acción</th>
                </tr>
              </thead>
              <tbody>
                {carrito.items.map((item) => (
                  <tr key={item.id}>
                    <td className="fw-semibold">{item.concepto}</td>
                    <td>{formatearFecha(item.vencimiento)}</td>
                    <td className="text-end fw-bold">{formatearPesos(item.monto)}</td>
                    <td className="text-end">
                      <Button size="sm" variant="outline-danger" onClick={() => carrito.quitar(item.id)}
                        aria-label={`Quitar ${item.concepto}`}>
                        Quitar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="border-0 shadow-sm p-4">
            <h2 className="h5 fw-bold">Resumen</h2>
            <p className="d-flex justify-content-between mb-1">
              <span>Cuotas</span><span>{carrito.cantidad}</span>
            </p>
            <p className="d-flex justify-content-between fs-5 fw-bold">
              <span>Total</span><span>{formatearPesos(carrito.total)}</span>
            </p>
            <Form noValidate onSubmit={pagar}>
              <Form.Group className="mb-3" controlId="medioPago">
                <Form.Label className="fw-semibold">Medio de pago *</Form.Label>
                <Form.Select value={medioPago} onChange={(e) => setMedioPago(e.target.value)} isInvalid={medioInvalido} required aria-describedby="ayudaMedioPago">
                  <option value="">Selecciona un medio de pago</option>
                  {MEDIOS_PAGO.map((medio) => (
                    <option key={medio.valor} value={medio.valor}>{medio.texto}</option>
                  ))}
                </Form.Select>
                <Form.Text id="ayudaMedioPago" muted>Webpay, débito, crédito o transferencia</Form.Text>
                {/* d-block: el aviso se ve siempre que el campo es inválido (Safari no siempre lo mostraba) */}
                {medioInvalido && (
                  <Form.Control.Feedback type="invalid" className="d-block" role="alert">
                    Elige cómo vas a pagar antes de confirmar
                  </Form.Control.Feedback>
                )}
              </Form.Group>
              <Button type="submit" variant="success" size="lg" className="w-100 fw-bold" disabled={pagando}>
                {pagando ? 'Procesando...' : `Confirmar pago (${formatearPesos(carrito.total)})`}
              </Button>
            </Form>
            <Button as={Link} to="/alumno/mensualidades" variant="link" className="mt-2">Seguir agregando cuotas</Button>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default CarritoView;
