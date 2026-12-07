// MOLECULA: video de presentacion con control de velocidad (0.5x a 2x).
// useRef da acceso directo al elemento <video> para cambiar su playbackRate.
import { useRef, useState } from 'react';
import { Button, ButtonGroup } from 'react-bootstrap';

export const VELOCIDADES = [0.5, 1, 1.25, 1.5, 2];

function VideoPresentacion({ fuente, titulo }) {
  const video = useRef(null);
  const [velocidad, setVelocidad] = useState(1);

  const cambiarVelocidad = (valor) => {
    setVelocidad(valor);
    if (video.current) {
      video.current.playbackRate = valor;
    }
  };

  return (
    <figure className="mb-0">
      <div className="ratio ratio-16x9 video-plataforma">
        <video ref={video} controls preload="metadata" aria-label={titulo}>
          <source src={fuente} type="video/mp4" />
          Tu navegador no puede reproducir este video.
        </video>
      </div>
      <figcaption className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-2">
        <span className="small text-muted">{titulo}</span>
        <ButtonGroup size="sm" aria-label="Velocidad del video">
          {VELOCIDADES.map((valor) => (
            <Button key={valor} variant={valor === velocidad ? 'primary' : 'outline-primary'}
              aria-pressed={valor === velocidad} onClick={() => cambiarVelocidad(valor)}>
              {valor}x
            </Button>
          ))}
        </ButtonGroup>
      </figcaption>
    </figure>
  );
}

export default VideoPresentacion;
