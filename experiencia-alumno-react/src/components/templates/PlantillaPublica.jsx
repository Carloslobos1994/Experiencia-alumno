// TEMPLATE: estructura semantica de las paginas publicas (HTML5):
// <header> con la navegacion, <main> con el contenido de cada pagina y <footer> informativo.
import { Outlet } from 'react-router-dom';
import NavbarPublica from '../organisms/NavbarPublica';
import Footer from '../organisms/Footer';

function PlantillaPublica() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <header>
        <NavbarPublica />
      </header>
      <main className="flex-grow-1" id="contenido">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default PlantillaPublica;
