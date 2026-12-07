// MOLECULA: marca del portal (logo Duoc UC + sombrero + "Experiencia Alumno").
// Se usa en la barra publica y en la barra del portal, para que ambas se vean iguales.
import logoDuoc from '../../assets/logo-duoc-blanco.png';
import iconoSombrero from '../../assets/icono-sombrero.png';

function MarcaPortal() {
  return (
    <span className="marca-portal d-flex align-items-center gap-2">
      <img src={logoDuoc} alt="Duoc UC" className="marca-logo" />
      <span className="marca-separador" aria-hidden="true" />
      <img src={iconoSombrero} alt="" aria-hidden="true" className="marca-sombrero" />
      <span className="marca-texto">Experiencia Alumno</span>
    </span>
  );
}

export default MarcaPortal;
