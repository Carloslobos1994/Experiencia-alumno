// src/views/publico/NoticiasView.jsx
// Listado de noticias con busqueda por texto y filtro por categoria (estado con useState).
import { useState } from 'react';
import { Alert, Col, Container, Form, Row } from 'react-bootstrap';
import { CATEGORIAS_NOTICIA, NOTICIAS } from '../../data/noticias';
import TarjetaNoticia from '../../components/molecules/TarjetaNoticia';

export function filtrarNoticias(noticias, texto, categoria) {
  const buscado = texto.trim().toLowerCase();
  return noticias.filter(
    (noticia) =>
      (!categoria || noticia.categoria === categoria) &&
      (!buscado || `${noticia.titulo} ${noticia.resumen}`.toLowerCase().includes(buscado)),
  );
}

function NoticiasView() {
  const [texto, setTexto] = useState('');
  const [categoria, setCategoria] = useState('');
  const visibles = filtrarNoticias(NOTICIAS, texto, categoria);

  return (
    <Container className="my-5">
      <header className="mb-4">
        <h1 className="titulo-seccion">Noticias</h1>
        <p className="text-muted mb-0">Novedades académicas, de finanzas y de la comunidad.</p>
      </header>

      <Form className="row g-2 mb-4" role="search" onSubmit={(e) => e.preventDefault()}>
        <Col md={8}>
          <Form.Label htmlFor="buscar-noticia" visuallyHidden>Buscar noticias</Form.Label>
          <Form.Control id="buscar-noticia" type="search" placeholder="Buscar por título o resumen" value={texto}
            onChange={(e) => setTexto(e.target.value)} autoComplete="off" />
        </Col>
        <Col md={4}>
          <Form.Label htmlFor="filtro-categoria" visuallyHidden>Filtrar por categoría</Form.Label>
          <Form.Select id="filtro-categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Todas las categorías</option>
            {CATEGORIAS_NOTICIA.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Form.Select>
        </Col>
      </Form>

      {visibles.length === 0 ? (
        <Alert variant="info">No hay noticias que coincidan con tu búsqueda.</Alert>
      ) : (
        <Row className="g-4">
          {visibles.map((noticia) => (
            <Col md={6} lg={4} key={noticia.slug}>
              <TarjetaNoticia noticia={noticia} />
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}

export default NoticiasView;
