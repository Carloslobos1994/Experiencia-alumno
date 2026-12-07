// ORGANISMO: barra de navegacion. El menu cambia segun el rol del usuario (IE3.3.3).
import { useEffect, useState } from 'react';
import { Badge, Button, Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useCarrito } from '../../hooks/useCarrito';
import { ROLES, menuPorRol, rutaInicio } from '../../utils/permisos';
import { mensajesService } from '../../api/servicios';
import BadgeRol from '../atoms/BadgeRol';
import Avatar from '../atoms/Avatar';
import MarcaPortal from '../molecules/MarcaPortal';

function NavbarPrincipal() {
  const { usuario, logout } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [noLeidos, setNoLeidos] = useState(0);
  const { cantidad: enCarrito } = useCarrito();

  // Contador de mensajes no leidos (se actualiza al cambiar de pagina)
  useEffect(() => {
    if (!usuario) {
      return undefined;
    }
    let activo = true;
    mensajesService
      .noLeidos()
      .then((r) => activo && setNoLeidos(r.noLeidos))
      .catch(() => {});
    return () => {
      activo = false;
    };
  }, [usuario, ubicacion.pathname]);

  const cerrarSesion = () => {
    logout();
    navegar('/login', { replace: true });
  };

  return (
    <Navbar variant="dark" expand="xl" className="navbar-publica navbar-portal px-3 shadow-sm">
      <Container fluid>
        <Navbar.Brand as={Link} to={rutaInicio(usuario?.rol)} aria-label="Experiencia Alumno - Mi inicio">
          <MarcaPortal />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="menu-principal" label="Abrir menú" />
        <Navbar.Collapse id="menu-principal">
          <Nav className="me-auto ms-xl-3 text-nowrap">
            {menuPorRol(usuario?.rol).map((item) => (
              <Nav.Link key={item.ruta} as={NavLink} to={item.ruta} end={item.ruta === "/alumno"}>
                {item.texto}
                {item.ruta === '/mensajes' && noLeidos > 0 && (
                  <Badge bg="danger" pill className="ms-1" aria-label={`${noLeidos} mensajes sin leer`}>
                    {noLeidos}
                  </Badge>
                )}
              </Nav.Link>
            ))}
          </Nav>
          <div className="zona-usuario d-flex flex-wrap flex-xl-nowrap align-items-center gap-2 text-nowrap">
            {usuario?.rol === ROLES.ALUMNO && (
              <Nav.Link as={Link} to="/alumno/carrito" className="text-light position-relative me-1"
                aria-label={`Carrito: ${enCarrito} cuota(s)`}>
                <span aria-hidden="true">🛒</span>
                <Badge bg="warning" text="dark" pill className="ms-1">{enCarrito}</Badge>
              </Nav.Link>
            )}
            {/* Foto y nombre llevan al panel principal del rol (igual que la marca) */}
            <Link to={rutaInicio(usuario?.rol)} className="enlace-perfil d-flex align-items-center gap-2 text-decoration-none"
              title="Ir a mi panel principal">
              <Avatar nombre={usuario?.nombre} fotoUrl={usuario?.fotoUrl} tamano={34} borde={false} />
              {/* En la barra va el primer nombre (el nombre completo queda en el title) */}
              <span className="text-light small fw-semibold" title={usuario?.nombre}>{usuario?.nombre?.split(' ')[0]}</span>
            </Link>
            {/* El rol se muestra en pantallas muy anchas o dentro del menu del celular */}
            <span className="d-xl-none d-xxl-inline"><BadgeRol rol={usuario?.rol} /></span>
            <Button variant="outline-danger" size="sm" onClick={cerrarSesion}>
              Cerrar Sesión
            </Button>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavbarPrincipal;
