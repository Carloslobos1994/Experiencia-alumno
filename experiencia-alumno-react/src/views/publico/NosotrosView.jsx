// src/views/publico/NosotrosView.jsx
// Pagina "Nosotros": de que trata el proyecto, el equipo y las tecnologias usadas.
import { Badge, Card, Col, Container, Row } from 'react-bootstrap';
import { EQUIPO, TECNOLOGIAS } from '../../data/equipo';
import Avatar from '../../components/atoms/Avatar';

function NosotrosView() {
  return (
    <Container className="my-5">
      <article>
        <header className="mb-4">
          <h1 className="titulo-seccion">Nosotros</h1>
          <p className="lead">
            Experiencia Alumno nació en la asignatura Desarrollo Fullstack II para reunir en un solo lugar la información
            que hoy está dispersa: notas, pagos, mensajes y encuestas.
          </p>
        </header>

        <section aria-labelledby="titulo-mision" className="mb-5">
          <h2 id="titulo-mision" className="h4 fw-bold">Nuestra misión</h2>
          <p>
            Que alumnos, profesores y Administración trabajen sobre los mismos datos, con acceso seguro según el rol de
            cada usuario y disponible en línea desde cualquier dispositivo.
          </p>
        </section>

        <section aria-labelledby="titulo-equipo" className="mb-5">
          <h2 id="titulo-equipo" className="h4 fw-bold mb-3">El equipo</h2>
          <Row className="g-4">
            {EQUIPO.map((integrante) => (
              <Col sm={6} lg={3} key={integrante.nombre}>
                <Card as="article" className="tarjeta-equipo h-100 border-0 shadow-sm text-center">
                  <Card.Body>
                    <div className="d-flex justify-content-center mb-3">
                      <Avatar nombre={integrante.nombre} fotoUrl={integrante.foto} tamano={96} />
                    </div>
                    <Card.Title as="h3" className="h6 fw-bold mb-1">{integrante.nombre}</Card.Title>
                    <p className="small text-muted mb-2">{integrante.carrera}</p>
                    <Card.Text className="small">{integrante.aporte}</Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </section>

        <section aria-labelledby="titulo-tecnologias">
          <h2 id="titulo-tecnologias" className="h4 fw-bold mb-3">Tecnologías</h2>
          <ul className="list-inline mb-0">
            {TECNOLOGIAS.map((tecnologia) => (
              <li key={tecnologia} className="list-inline-item mb-2">
                <Badge bg="dark" className="p-2">{tecnologia}</Badge>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </Container>
  );
}

export default NosotrosView;
