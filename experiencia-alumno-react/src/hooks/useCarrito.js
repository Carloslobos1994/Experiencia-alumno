// src/hooks/useCarrito.js
// Acceso al carrito con useContext. Fuera de <CarritoProvider> devuelve un carrito vacio de solo lectura,
// asi los componentes que muestran el contador (como el navbar) funcionan en cualquier contexto.
import { useContext } from 'react';
import { CarritoContext } from '../context/CarritoContext';

const SIN_CARRITO = {
  items: [],
  cantidad: 0,
  total: 0,
  contiene: () => false,
  agregar: () => {},
  quitar: () => {},
  quitarVarios: () => {},
  sincronizar: () => {},
  vaciar: () => {},
};

export function useCarrito() {
  return useContext(CarritoContext) ?? SIN_CARRITO;
}
