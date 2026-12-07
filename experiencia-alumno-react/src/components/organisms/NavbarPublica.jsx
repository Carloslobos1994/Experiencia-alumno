// ORGANISMO: barra de navegacion de la parte publica (sin sesion).
// Se colapsa en un menu "hamburguesa" en pantallas pequenas (responsivo con Bootstrap).
import { Button, Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { rutaInicio } from '../../utils/permisos';
import MarcaPortal from '../molecules/MarcaPortal';

export const ENLACES_PUBLICOS = [
  { ruta: '/', texto: 'Inicio' },
  { ruta: '/nosotros', texto: 'Nosotros' },
  { ruta: '/noticias', texto: 'Noticias' },
  { ruta: '/contacto', texto: 'Contacto' },
];

function NavbarPublica() {
  const { usuario } = useAuth();

  return (
    <Navbar expand="md" className="navbar-publica shadow-sm" variant="dark">
      <Container>
        <Navbar.Brand as={Link} to="/" aria-label="Experiencia Alumno - Inicio">
          <MarcaPortal />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="menu-publico" label="Abrir menú" />
        <Navbar.Collapse id="menu-publico">
          <Nav className="ms-auto align-items-md-center gap-md-2" as="ul">
            {ENLACES_PUBLICOS.map((enlace) => (
              <Nav.Item as="li" key={enlace.ruta}>
                <Nav.Link as={NavLink} to={enlace.ruta} end={enlace.ruta === '/'}>
                  {enlace.texto}
                </Nav.Link>
              </Nav.Item>
            ))}
            <Nav.Item as="li" className="mt-2 mt-md-0">
              {usuario ? (
                <Button as={Link} to={rutaInicio(usuario.rol)} variant="warning" className="fw-bold">
                  Ir a mi portal
                </Button>
              ) : (
                <Button as={Link} to="/login" variant="warning" className="fw-bold">
                  Iniciar sesión
                </Button>
              )}
            </Nav.Item>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavbarPublica;
