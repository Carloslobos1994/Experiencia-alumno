// src/context/CarritoProvider.jsx
// Proveedor del carrito de mensualidades:
// - El estado (useState) guarda las cuotas agregadas: { id, concepto, monto, vencimiento }.
// - Se persiste en localStorage por usuario, asi el carrito sigue ahi aunque se recargue o cierre la pagina.
// - useEffect vuelve a leer el carrito cuando cambia el usuario (login / logout).
// - useMemo calcula cantidad y total solo cuando cambian los items.
import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CarritoContext } from './CarritoContext';
import { AuthContext } from './AuthContext';
import { guardarLista, leerLista } from '../utils/almacenamiento';

export const claveCarrito = (usuarioId) => `experiencia-alumno-carrito-${usuarioId}`;

export function CarritoProvider({ children }) {
  const usuarioId = useContext(AuthContext)?.usuario?.id ?? null;
  const [items, setItems] = useState(() => (usuarioId ? leerLista(claveCarrito(usuarioId)) : []));

  useEffect(() => {
    setItems(usuarioId ? leerLista(claveCarrito(usuarioId)) : []);
  }, [usuarioId]);

  // Cada cambio se guarda en localStorage (solo si hay un usuario con sesion)
  const actualizar = useCallback(
    (cambio) => {
      setItems((actuales) => {
        const nuevos = cambio(actuales);
        if (usuarioId) {
          guardarLista(claveCarrito(usuarioId), nuevos);
        }
        return nuevos;
      });
    },
    [usuarioId],
  );

  const agregar = useCallback(
    (cuota) =>
      actualizar((actuales) =>
        actuales.some((item) => item.id === cuota.id)
          ? actuales
          : [...actuales, { id: cuota.id, concepto: cuota.concepto, monto: cuota.monto, vencimiento: cuota.vencimiento }],
      ),
    [actualizar],
  );
  const quitar = useCallback((id) => actualizar((actuales) => actuales.filter((item) => item.id !== id)), [actualizar]);
  const quitarVarios = useCallback((ids) => actualizar((actuales) => actuales.filter((item) => !ids.includes(item.id))), [actualizar]);
  /** Deja en el carrito solo las cuotas que siguen pendientes (por si se pagaron en otra sesion). */
  const sincronizar = useCallback(
    (idsPendientes) => actualizar((actuales) => {
      const filtrados = actuales.filter((item) => idsPendientes.includes(item.id));
      return filtrados.length === actuales.length ? actuales : filtrados;
    }),
    [actualizar],
  );
  const vaciar = useCallback(() => actualizar(() => []), [actualizar]);

  const valor = useMemo(
    () => ({
      items,
      cantidad: items.length,
      total: items.reduce((suma, item) => suma + item.monto, 0),
      contiene: (id) => items.some((item) => item.id === id),
      agregar,
      quitar,
      quitarVarios,
      sincronizar,
      vaciar,
    }),
    [items, agregar, quitar, quitarVarios, sincronizar, vaciar],
  );

  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>;
}
