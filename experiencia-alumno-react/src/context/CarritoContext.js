// src/context/CarritoContext.js
// Contexto global del carrito de mensualidades: { items, cantidad, total, agregar, quitar, contiene, vaciar, ... }.
import { createContext } from 'react';

export const CarritoContext = createContext(null);
