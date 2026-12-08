# Experiencia Alumno · Duoc UC

Aplicación full stack del portal del estudiante (DSY1104 Desarrollo Fullstack II · Examen Final Transversal).

- **Portal:** http://100.30.26.113
- **Swagger:** http://100.30.26.113/swagger-ui/index.html
- **Video de presentación:** [`experiencia-alumno-react/public/media/experiencia-alumno.mp4`](experiencia-alumno-react/public/media/experiencia-alumno.mp4) (también se ve en la portada del portal)

| Carpeta | Contenido |
|---|---|
| [`experiencia-alumno-api/`](experiencia-alumno-api/) | Backend Spring Boot: API REST `/api/v1` (54 endpoints), JWT con roles, PostgreSQL en AWS EC2, Swagger |
| [`experiencia-alumno-react/`](experiencia-alumno-react/) | Frontend React + Vite: Atomic Design, Bootstrap responsive, Axios, sesión con JWT, rutas protegidas por rol |
| [`docs/`](docs/) | ERS, manual de usuario, documentación de APIs, APIs e integración y cobertura del testing |

## Roles y cuentas
| Rol | Dominio del correo | Puede |
|---|---|---|
| Alumno | `@duocuc.cl` | Ver cursos y notas, pagar mensualidades con carrito y boleta, responder la encuesta docente, ver su portafolio y enviar mensajes |
| Profesor | `@profesorduocuc.cl` | Gestionar evaluaciones y notas de sus cursos y ver resultados anónimos de la encuesta |
| Administración | `@adminduocuc.cl` | Gestionar usuarios (RUT calculado y correo según el rol), cursos, mensualidades, boletas y encuestas |

## Pruebas
| Proyecto | Pruebas | Cobertura |
|---|---|---|
| Backend (JUnit 5 + Mockito + MockMvc, JaCoCo) | 125 | 95 % instrucciones · 90 % ramas |
| Frontend unitarias (Vitest + Testing Library, jsdom) | 328 | 99,5 % líneas · 96,5 % ramas |
| Frontend en navegador real (Vitest + Chromium) | 13 | Flujos completos |

## Equipo
| Integrante | Carrera | Presenta |
|---|---|---|
| Emilio Núñez | Ingeniería en Informática | Arquitectura, backend en capas, base de datos y despliegue en AWS |
| Carlos Lobos | Analista Programador | API REST, Swagger y reglas de negocio |
| Angelo Olivares | Ingeniería en Informática | Seguridad JWT, sesión, restricciones por rol y validación de formularios |
| Marcelo Pincheira | Ingeniería en Informática | React, flujo de compra, diseño responsive y pruebas |

Las instrucciones para ejecutar cada proyecto están en su propio README.
