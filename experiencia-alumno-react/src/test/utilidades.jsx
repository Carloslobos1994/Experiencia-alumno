// src/test/utilidades.jsx
// Ayudas para las pruebas: renderiza con router, sesion (AuthContext) y carrito reales.
import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CarritoProvider } from '../context/CarritoProvider';

export const ALUMNO = { id: 4, nombre: 'Carlos Lobos', carrera: 'Analista Programador', rol: 'ALUMNO' };

/** rutas: { '/ruta': <Elemento /> }. Devuelve el resultado de render(). */
export function renderConCarrito(rutas, { ruta = Object.keys(rutas)[0], usuario = ALUMNO } = {}) {
  return render(
    <AuthContext.Provider value={{ usuario }}>
      <CarritoProvider>
        <MemoryRouter initialEntries={[ruta]}>
          <Routes>
            {Object.entries(rutas).map(([path, elemento]) => (
              <Route key={path} path={path} element={elemento} />
            ))}
          </Routes>
        </MemoryRouter>
      </CarritoProvider>
    </AuthContext.Provider>,
  );
}
