// ORGANISMO: carrusel con el recorrido del portal (flechas < > e indicadores de Bootstrap).
// Si una captura no carga, se muestra una tarjeta con su titulo y descripcion.
import { useState } from 'react';
import { Carousel } from 'react-bootstrap';

function CarruselPortal({ capturas }) {
  const [fallidas, setFallidas] = useState({});

  return (
    <Carousel className="carrusel-portal shadow" interval={6000} aria-label="Recorrido por el portal"
      prevLabel="Captura anterior" nextLabel="Captura siguiente">
      {capturas.map((captura, indice) => (
        <Carousel.Item key={captura.archivo}>
          {fallidas[captura.archivo] ? (
            <div className="carrusel-sin-imagen d-flex flex-column justify-content-center align-items-center text-center p-4">
              <span className="carrusel-numero">{indice + 1}</span>
              <h3 className="h4 fw-bold mt-2">{captura.titulo}</h3>
              <p className="mb-0">{captura.descripcion}</p>
            </div>
          ) : (
            <img className="d-block w-100 carrusel-imagen" src={captura.archivo}
              alt={`${captura.titulo}: ${captura.descripcion}`}
              onError={() => setFallidas((f) => ({ ...f, [captura.archivo]: true }))} />
          )}
          {!fallidas[captura.archivo] && (
            <Carousel.Caption className="carrusel-leyenda">
              <h3 className="h6 fw-bold mb-0">{indice + 1}. {captura.titulo}</h3>
              <p className="small mb-0 d-none d-md-block">{captura.descripcion}</p>
            </Carousel.Caption>
          )}
        </Carousel.Item>
      ))}
    </Carousel>
  );
}

export default CarruselPortal;
