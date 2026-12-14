# Prompt maestro

## Prompt para una primera generación

Implementa Volta EV como proyecto final del Laboratorio 2 del SENA. Lee `AGENTS.md`, la memoria y los cinco perfiles del kit del instructor. Sigue `docs/SISTEMA_DE_DISENO.md`. Utiliza los archivos de imagen y URLs ya definidos, con sus dimensiones, autoría y textos alternativos. Aplica Tailwind CSS mobile-first y Space Grotesk y DM Sans de Google Fonts. Usa estructura semántica, estados accesibles, navegación de teclado y contraste WCAG AA como objetivo.

Usa React 18, Vite, React Router, TanStack Query y TypeScript estricto en `web/`. Usa NestJS, Zod, TypeORM, MySQL, bcryptjs y JWT en `server/`. Coloca los contratos de formularios y el cálculo de cuota en `shared/`. Sirve el frontend compilado y la API desde el mismo servicio. Mantén Swagger en `/api/docs`, health check en `/api/health` y migraciones versionadas sin sincronización automática.

Implementa inicio, inventario con búsqueda, marca, categoría, año, precio máximo, batería mínima y paginación. Incluye ficha con imagen ampliable y especificaciones, formularios de prueba de manejo, cotización y contacto, simulador en COP con tasa anual ingresada, guía eléctrica y panel administrativo. Usa inventario de ejemplo, una agenda de Colombia de lunes a sábado y datos de contacto ficticios `@example.com`. Valida entradas en servidor, bloquea horarios duplicados incluso con concurrencia y libera el horario al cancelar. Protege el panel con JWT de expiración corta, rate limit y contraseña configurada por entorno. Permite crear, editar, pausar y eliminar vehículos según sus relaciones, gestionar citas y marcar solicitudes atendidas. Excluye pagos reales, cuentas de clientes y envío de correos de la demostración.

Implementa por capas, verifica las pruebas de los módulos, ejecuta la compilación y deja Dockerfile, configuración de Railway, CI para MySQL y README. Registra decisiones reales en la memoria.

## Micro-prompts para correcciones puntuales

1. En `web/src/styles.css`, ajusta solo el contenedor del hero si el ancho de 320 px desborda. Conserva paleta, contenido y navegación. Verifica el ancho antes y después.
2. En el servicio de agenda, corrige únicamente la validación del horario si la medianoche en UTC desplaza la fecha local. Conserva el contrato REST. Ejecuta la prueba de zona horaria.
3. En el formulario de catálogo, ajusta solo el filtro que falle. Conserva su contrato de URL y prueba una búsqueda con y sin coincidencias.

Usa como máximo dos o tres ajustes puntuales previstos por la guía. La rúbrica evalúa que el resultado funcional se logre en hasta cinco iteraciones. Anota las iteraciones reales y los créditos visibles en la herramienta que uses.
