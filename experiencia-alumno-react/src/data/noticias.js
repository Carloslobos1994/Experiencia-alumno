// src/data/noticias.js
// Contenido estatico de la seccion publica "Noticias" (no requiere backend).
export const CATEGORIAS_NOTICIA = ['Académico', 'Finanzas', 'Comunidad'];

export const NOTICIAS = [
  {
    slug: 'encuesta-docente-2026-2',
    titulo: 'Ya está abierta la Encuesta Docente 2026-2',
    categoria: 'Académico',
    fecha: '2026-11-20',
    resumen: 'Tu opinión ayuda a mejorar las clases. Responde la encuesta de cada asignatura antes del 15 de diciembre.',
    contenido: [
      'La encuesta docente es anónima: los profesores solo ven los promedios por pregunta y los comentarios, nunca el nombre de quien respondió.',
      'Cada encuesta tiene cuatro preguntas con escala de 1 a 5 y un comentario opcional. Puedes responderla una sola vez por asignatura.',
      'Ingresa al portal con tu cuenta de alumno y busca la opción "Encuesta docente" en el menú.',
    ],
  },
  {
    slug: 'pago-de-mensualidades-en-linea',
    titulo: 'Paga tus mensualidades en línea con el carrito',
    categoria: 'Finanzas',
    fecha: '2026-11-12',
    resumen: 'Agrega una o varias cuotas al carrito, elige el medio de pago y recibe tu boleta al instante.',
    contenido: [
      'Desde la sección Mensualidades puedes ver todas tus cuotas con su estado: pendiente o pagada.',
      'Agrega las cuotas pendientes al carrito, revisa el total y confirma el pago. El sistema genera la boleta de inmediato y la cuota queda registrada como pagada.',
      'El carrito se guarda en tu navegador, así que si cierras la página tus cuotas seleccionadas siguen ahí.',
    ],
  },
  {
    slug: 'notas-en-tiempo-real',
    titulo: 'Revisa tus notas apenas el profesor las registra',
    categoria: 'Académico',
    fecha: '2026-10-30',
    resumen: 'Las calificaciones se publican en el portal en cuanto el docente las guarda, junto con tu promedio ponderado.',
    contenido: [
      'Cada asignatura muestra sus evaluaciones con fecha, tipo, ponderación y nota.',
      'El promedio se calcula según el porcentaje de cada evaluación y se actualiza automáticamente.',
    ],
  },
  {
    slug: 'feria-de-proyectos-informatica',
    titulo: 'Feria de proyectos de la Escuela de Informática',
    categoria: 'Comunidad',
    fecha: '2026-10-15',
    resumen: 'Los equipos de Desarrollo Fullstack presentarán sus aplicaciones integradas con backend y despliegue en la nube.',
    contenido: [
      'La feria reúne proyectos de distintas asignaturas: aplicaciones web con React y Spring Boot, apps móviles y modelos de base de datos.',
      'Experiencia Alumno será uno de los proyectos presentados, con su despliegue en Amazon Web Services.',
    ],
  },
];

export function buscarNoticia(slug) {
  return NOTICIAS.find((noticia) => noticia.slug === slug);
}
