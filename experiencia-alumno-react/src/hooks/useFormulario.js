// src/hooks/useFormulario.js
// Hook propio para formularios controlados con validacion en tiempo real:
// - useState guarda los valores y que campos ya toco el usuario.
// - useMemo recalcula los errores cada vez que cambia un valor.
// - useRef guarda una referencia a cada input para llevar el foco al primer campo con error.
import { useMemo, useRef, useState } from 'react';
import { validarCampos } from '../utils/reglas';

export function useFormulario(valoresIniciales, reglasPorCampo) {
  const [valores, setValores] = useState(valoresIniciales);
  const [tocados, setTocados] = useState({});
  const referencias = useRef({});

  const errores = useMemo(() => validarCampos(valores, reglasPorCampo), [valores, reglasPorCampo]);

  const marcarTocado = (campo) => setTocados((actual) => (actual[campo] ? actual : { ...actual, [campo]: true }));

  /** Props listas para un Form.Control / Form.Select / Form.Check: value, onChange, onBlur, ref e isInvalid. */
  const registrar = (campo, { tipo } = {}) => {
    const esCheck = tipo === 'checkbox';
    return {
      name: campo,
      ref: (elemento) => {
        referencias.current[campo] = elemento;
      },
      ...(esCheck ? { checked: Boolean(valores[campo]) } : { value: valores[campo] ?? '' }),
      onChange: (evento) => {
        const valor = esCheck ? evento.target.checked : evento.target.value;
        setValores((actual) => ({ ...actual, [campo]: valor }));
        marcarTocado(campo);
      },
      onBlur: () => marcarTocado(campo),
      isInvalid: Boolean(tocados[campo] && errores[campo]),
    };
  };

  /** Mensaje de error a mostrar bajo el campo (solo si el usuario ya lo toco). */
  const errorDe = (campo) => (tocados[campo] ? errores[campo] : undefined);

  /** Marca todos los campos como tocados; si hay errores, enfoca el primero y devuelve false. */
  const validarTodo = () => {
    const todos = Object.fromEntries(Object.keys(reglasPorCampo).map((campo) => [campo, true]));
    setTocados((actual) => ({ ...actual, ...todos }));
    const primero = Object.keys(reglasPorCampo).find((campo) => errores[campo]);
    if (primero) {
      referencias.current[primero]?.focus();
      return false;
    }
    return true;
  };

  const reiniciar = (nuevosValores = valoresIniciales) => {
    setValores(nuevosValores);
    setTocados({});
  };

  return { valores, setValores, errores, registrar, errorDe, validarTodo, reiniciar, esValido: Object.keys(errores).length === 0 };
}
