// ORGANISMO: pie de pagina informativo (enlaces, contacto y datos institucionales).
import { Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function Footer() {
  const anioActual = new Date().getFullYear();

  return (
    <footer className="footer-informativo mt-auto">
      <Container className="py-4">
        <Row className="gy-3">
          <Col md={5}>
            <p className="h6 fw-bold text-white mb-2">Experiencia Alumno</p>
            <p className="small mb-0">
              Portal académico que reúne notas, mensualidades, mensajes y encuestas de alumnos, profesores y Administración.
            </p>
          </Col>
          <Col sm={6} md={3}>
            <p className="h6 fw-bold text-white mb-2">Enlaces</p>
            <nav aria-label="Enlaces del sitio">
              <ul className="list-unstyled small mb-0">
                <li><Link to="/">Inicio</Link></li>
                <li><Link to="/nosotros">Nosotros</Link></li>
                <li><Link to="/noticias">Noticias</Link></li>
                <li><Link to="/contacto">Contacto</Link></li>
              </ul>
            </nav>
          </Col>
          <Col sm={6} md={4}>
            <p className="h6 fw-bold text-white mb-2">Contacto</p>
            <address className="small mb-0">
              Escuela de Informática y Telecomunicaciones<br />
              Sede Plaza Oeste, Santiago<br />
              <a href="mailto:experiencia.alumno@duocuc.cl">experiencia.alumno@duocuc.cl</a>
            </address>
          </Col>
        </Row>
        <hr className="border-secondary" />
        <p className="text-center small mb-0">
          © {anioActual} Duoc UC. Todos los derechos reservados. Plataforma Institucional de Experiencia Alumno — Escuela de Informática y Telecomunicaciones
        </p>
      </Container>
    </footer>
  );
}

export default Footer;
