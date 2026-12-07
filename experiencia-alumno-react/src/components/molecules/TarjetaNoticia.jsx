// MOLECULA: tarjeta (card) de una noticia. Recibe la noticia por props y enlaza a su detalle.
import { Badge, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { formatearFecha } from '../../utils/formato';

function TarjetaNoticia({ noticia }) {
  return (
    <Card as="article" className="tarjeta-noticia h-100 border-0 shadow-sm">
      <Card.Body className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <Badge bg="primary">{noticia.categoria}</Badge>
          <time dateTime={noticia.fecha} className="small text-muted">{formatearFecha(noticia.fecha)}</time>
        </div>
        <Card.Title as="h3" className="h5 fw-bold">{noticia.titulo}</Card.Title>
        <Card.Text className="text-muted flex-grow-1">{noticia.resumen}</Card.Text>
        <Link to={`/noticias/${noticia.slug}`} className="fw-semibold" aria-label={`Leer más: ${noticia.titulo}`}>
          Leer más →
        </Link>
      </Card.Body>
    </Card>
  );
}

export default TarjetaNoticia;
