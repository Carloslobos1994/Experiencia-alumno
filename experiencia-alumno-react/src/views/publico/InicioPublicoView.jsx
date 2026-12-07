// src/views/publico/InicioPublicoView.jsx
// Portada publica (HTML5 semantico): presentacion, funciones por rol, video embebido y ultimas noticias.
import { Button, Card, Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { rutaInicio } from '../../utils/permisos';
import { NOTICIAS } from '../../data/noticias';
import TarjetaNoticia from '../../components/molecules/TarjetaNoticia';
import { CAPTURAS } from '../../data/capturas';
import CarruselPortal from '../../components/organisms/CarruselPortal';
import VideoPresentacion from '../../components/molecules/VideoPresentacion';

export const FUNCIONES_POR_ROL = [
  { rol: 'Alumno', icono: '🎓', detalle: 'Revisa tus notas y promedios, paga tus mensualidades con el carrito, responde la encuesta docente y escribe a tus profesores.' },
  { rol: 'Profesor', icono: '📚', detalle: 'Crea evaluaciones, registra notas en la planilla de cada curso y revisa los resultados anónimos de la encuesta.' },
  { rol: 'Administración', icono: '🏛️', detalle: 'Gestiona usuarios, cursos e inscripciones, carga las cuotas mensuales y administra las encuestas.' },
];

// Video de presentacion del proyecto (se presenta desde el servidor): carpeta public/media del frontend.
export const VIDEO_PRESENTACION = '/media/experiencia-alumno.mp4';

function InicioPublicoView() {
  const { usuario } = useAuth();
  const ultimas = NOTICIAS.slice(0, 3);

  return (
    <>
      <section className="hero-publico" aria-labelledby="titulo-portada">
        <Container>
          <Row className="align-items-center gy-4">
            <Col lg={7}>
              <p className="text-warning fw-bold text-uppercase small mb-2">Duoc UC · Escuela de Informática</p>
              <h1 id="titulo-portada" className="display-5 fw-bold">Todo tu semestre en un solo portal</h1>
              <p className="lead">
                Experiencia Alumno reúne tus notas, mensualidades, mensajes y encuestas. Alumnos, profesores y
                Administración trabajan sobre la misma información, en línea.
              </p>
              <div className="d-flex flex-wrap gap-2">
                {usuario ? (
                  <Button as={Link} to={rutaInicio(usuario.rol)} variant="warning" size="lg" className="fw-bold">
                    Ir a mi portal
                  </Button>
                ) : (
                  <Button as={Link} to="/login" variant="warning" size="lg" className="fw-bold">
                    Iniciar sesión
                  </Button>
                )}
                <Button as={Link} to="/nosotros" variant="outline-light" size="lg">
                  Conocer el proyecto
                </Button>
              </div>
            </Col>
            <Col lg={5}>
              <CarruselPortal capturas={CAPTURAS} />
            </Col>
          </Row>
        </Container>
      </section>

      <section className="seccion" aria-labelledby="titulo-roles">
        <Container>
          <h2 id="titulo-roles" className="titulo-seccion">Un portal para cada rol</h2>
          <Row className="g-4">
            {FUNCIONES_POR_ROL.map((funcion) => (
              <Col md={4} key={funcion.rol}>
                <Card as="article" className="tarjeta-rol h-100 border-0 shadow-sm">
                  <Card.Body>
                    <span className="icono-rol" aria-hidden="true">{funcion.icono}</span>
                    <Card.Title as="h3" className="h5 fw-bold mt-2">{funcion.rol}</Card.Title>
                    <Card.Text className="text-muted">{funcion.detalle}</Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section className="seccion seccion-alterna" aria-labelledby="titulo-video">
        <Container>
          <Row className="align-items-center gy-4">
            <Col lg={5}>
              <h2 id="titulo-video" className="titulo-seccion">Presentación del proyecto</h2>
              <p>
                En este video presentamos Experiencia Alumno: la Administración prepara el curso, el profesor registra
                las notas y el alumno revisa su información y paga sus mensualidades. Puedes ajustar la velocidad.
              </p>
              <ul className="lista-check">
                <li>Datos guardados en PostgreSQL</li>
                <li>Acceso seguro con JWT y roles</li>
                <li>Desplegado en Amazon Web Services</li>
              </ul>
            </Col>
            <Col lg={7}>
              <VideoPresentacion fuente={VIDEO_PRESENTACION} titulo="Presentación del proyecto Experiencia Alumno" />
            </Col>
          </Row>
        </Container>
      </section>

      <section className="seccion" aria-labelledby="titulo-noticias">
        <Container>
          <div className="d-flex justify-content-between align-items-end mb-3">
            <h2 id="titulo-noticias" className="titulo-seccion mb-0">Últimas noticias</h2>
            <Link to="/noticias" className="fw-semibold">Ver todas</Link>
          </div>
          <Row className="g-4">
            {ultimas.map((noticia) => (
              <Col md={4} key={noticia.slug}>
                <TarjetaNoticia noticia={noticia} />
              </Col>
            ))}
          </Row>
        </Container>
      </section>
    </>
  );
}

export default InicioPublicoView;
