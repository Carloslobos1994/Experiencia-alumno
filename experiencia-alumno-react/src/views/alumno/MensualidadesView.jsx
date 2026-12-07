// src/views/alumno/MensualidadesView.jsx
// Mensualidades del alumno: las cuotas las carga Finanzas; el alumno agrega las pendientes al carrito
// (cards o casillas de la tabla) y luego paga desde "Ir a pagar". Abajo se listan sus boletas.
import { useEffect } from 'react';
import { Alert, Button, Card, Col, Container, Row, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useDatos } from '../../hooks/useDatos';
import { useCarrito } from '../../hooks/useCarrito';
import { finanzasService } from '../../api/servicios';
import { formatearFechaHora, formatearPesos } from '../../utils/formato';
import Cargando from '../../components/atoms/Cargando';
import AlertaMensaje from '../../components/atoms/AlertaMensaje';
import EncabezadoPagina from '../../components/molecules/EncabezadoPagina';
import TarjetaCuota from '../../components/molecules/TarjetaCuota';
import TablaCuotas from '../../components/organisms/TablaCuotas';

const cargarFinanzas = () =>
  Promise.all([finanzasService.misCuotas(), finanzasService.misBoletas()]).then(([cuotas, boletas]) => ({ cuotas, boletas }));

function MensualidadesView() {
  const { usuario } = useAuth();
  const { datos, cargando, error } = useDatos(cargarFinanzas);
  const carrito = useCarrito();
  const { sincronizar } = carrito;

  const cuotas = datos?.cuotas;
  // Si una cuota del carrito ya fue pagada (por ejemplo, en otra sesion), se saca del carrito
  useEffect(() => {
    if (cuotas) {
      sincronizar(cuotas.filter((c) => c.estado === 'PENDIENTE').map((c) => c.id));
    }
  }, [cuotas, sincronizar]);

  if (cargando) {
    return <Cargando />;
  }

  const todas = cuotas ?? [];
  const pendientes = todas.filter((c) => c.estado === 'PENDIENTE');
  const boletas = datos?.boletas ?? [];
  const seleccionadas = carrito.items.map((item) => item.id);

  const alternar = (cuota) => (carrito.contiene(cuota.id) ? carrito.quitar(cuota.id) : carrito.agregar(cuota));
  const alternarPorId = (id) => alternar(todas.find((c) => c.id === id));

  return (
    <Container className="my-4">
      <EncabezadoPagina titulo="Estado de Mensualidades y Aranceles" subtitulo={`Carrera: ${usuario.carrera}`} />
      <AlertaMensaje mensaje={error} />

      <section aria-labelledby="titulo-pendientes" className="mb-4">
        <h2 id="titulo-pendientes" className="h5 fw-bold text-primary mb-3">Cuotas pendientes</h2>
        {pendientes.length === 0 ? (
          <Alert variant="success">¡Estás al día! No tienes cuotas pendientes.</Alert>
        ) : (
          <Row className="g-3">
            {pendientes.map((cuota) => (
              <Col sm={6} lg={4} key={cuota.id}>
                <TarjetaCuota cuota={cuota} enCarrito={carrito.contiene(cuota.id)} onAlternar={alternar} />
              </Col>
            ))}
          </Row>
        )}
      </section>

      <Card className="resumen-carrito border-0 shadow-sm p-3 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <h2 className="h5 text-secondary mb-0">
            Carrito: <span className="text-dark fw-bold">{carrito.cantidad} cuota(s)</span> · Total a pagar:{' '}
            <span className="text-dark fw-bold">{formatearPesos(carrito.total)}</span>
          </h2>
          {carrito.cantidad === 0 ? (
            <Button variant="success" size="lg" className="fw-bold px-4" disabled>Ir a pagar</Button>
          ) : (
            <Button as={Link} to="/alumno/carrito" variant="success" size="lg" className="fw-bold px-4">Ir a pagar</Button>
          )}
        </div>
      </Card>

      <section aria-labelledby="titulo-historial" className="mb-4">
        <h2 id="titulo-historial" className="h5 fw-bold text-primary mb-3">Historial de cuotas</h2>
        <Card className="shadow-sm border-0 p-3 rounded-3">
          <TablaCuotas cuotas={todas} seleccionadas={seleccionadas} onToggle={alternarPorId} />
        </Card>
      </section>

      <section aria-labelledby="titulo-boletas">
        <h2 id="titulo-boletas" className="h5 text-primary fw-bold mb-3">Mis Boletas</h2>
        <Card className="shadow-sm border-0 p-3 rounded-3">
          <Table responsive hover className="align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>N° Boleta</th>
                <th>Fecha</th>
                <th>Detalle</th>
                <th>Medio de pago</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {boletas.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-3">Aún no tienes boletas.</td>
                </tr>
              )}
              {boletas.map((b) => (
                <tr key={b.id}>
                  <td className="fw-bold">{b.numero}</td>
                  <td>{formatearFechaHora(b.fecha)}</td>
                  <td className="small">{b.detalles.map((d) => d.concepto).join(', ')}</td>
                  <td>{b.medioPago}</td>
                  <td className="fw-bold">{formatearPesos(b.total)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </section>
    </Container>
  );
}

export default MensualidadesView;
