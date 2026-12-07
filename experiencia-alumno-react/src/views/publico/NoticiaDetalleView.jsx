// src/views/publico/NoticiaDetalleView.jsx
// Detalle de una noticia: useParams lee el ":slug" de la URL (/noticias/:slug).
import { Alert, Badge, Button, Container } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import { buscarNoticia } from '../../data/noticias';
import { formatearFecha } from '../../utils/formato';

function NoticiaDetalleView() {
  const { slug } = useParams();
  const noticia = buscarNoticia(slug);

  if (!noticia) {
    return (
      <Container className="my-5">
        <Alert variant="warning">La noticia que buscas no existe o fue retirada.</Alert>
        <Button as={Link} to="/noticias" variant="outline-primary">Volver a noticias</Button>
      </Container>
    );
  }

  return (
    <Container className="my-5" style={{ maxWidth: '820px' }}>
      <nav aria-label="Ruta de navegación" className="small mb-3">
        <Link to="/noticias">Noticias</Link> / <span className="text-muted">{noticia.categoria}</span>
      </nav>
      <article>
        <header className="mb-4">
          <Badge bg="primary" className="mb-2">{noticia.categoria}</Badge>
          <h1 className="fw-bold">{noticia.titulo}</h1>
          <time dateTime={noticia.fecha} className="text-muted">{formatearFecha(noticia.fecha)}</time>
        </header>
        <p className="lead">{noticia.resumen}</p>
        {noticia.contenido.map((parrafo) => (
          <p key={parrafo}>{parrafo}</p>
        ))}
      </article>
      <Button as={Link} to="/noticias" variant="outline-primary" className="mt-3">← Volver a noticias</Button>
    </Container>
  );
}

export default NoticiaDetalleView;
