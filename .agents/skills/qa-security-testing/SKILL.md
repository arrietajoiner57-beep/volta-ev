# Skill: QA & Security Testing

## Propósito

Verificar que el sitio y la API del concesionario EV cumplen los requisitos funcionales y no funcionales, protegen los datos y están preparados para desplegarse de forma controlada.

## Activación

Usa esta skill para planes de prueba, pruebas funcionales, integración, E2E, pruebas de API, regresión, accesibilidad, rendimiento, análisis de seguridad, revisión de dependencias y criterios de release.

## Principios

- Prueba el comportamiento real; no deduzcas que funciona porque el código compila.
- Basa los casos en requisitos y criterios de aceptación verificables.
- Distingue defecto, riesgo, limitación conocida y mejora.
- Prioriza fallos que comprometan datos personales, pagos, inventario, reservas o acceso administrativo.
- Usa datos sintéticos y entornos aislados.
- No ejecutes pruebas destructivas sobre producción ni realices escaneos intrusivos sin autorización explícita.
- No afirmes que el sistema es seguro o está libre de vulnerabilidades por haber ejecutado un conjunto limitado de pruebas.

## Estrategia de pruebas

### 1. Pruebas funcionales

Verifica, según el alcance implementado:

- Home: enlaces, CTA, navegación y contenido.
- Inventario: listado, filtros, búsqueda, ordenamiento y paginación.
- Detalle: datos, galería, especificaciones y CTAs.
- Leads: validación, envío, persistencia y confirmación.
- Test drives: selección de vehículo, fecha/hora, disponibilidad, confirmación y estados.
- Simulador: límites de entrada, fórmula aprobada, redondeos y presentación de supuestos.
- Checkout: solo cuando esté implementado y configurado el proveedor; verifica estados y resultado confirmado por servidor.
- Blog y contacto: navegación, validación y manejo de errores.
- Admin: CRUD autorizado, filtros, estados y auditoría.

Incluye casos positivos, negativos, límites, campos vacíos, datos inválidos y fallos de dependencias.

### 2. Pruebas de API

Para cada endpoint valida:

- Método, ruta, parámetros y contrato de respuesta.
- Códigos HTTP y estructura de errores.
- Validación de body, query y params.
- Autenticación y autorización.
- Paginación, límites y filtros.
- Comportamiento ante registros inexistentes y duplicados.
- Rate limiting y respuestas ante abuso.
- Idempotencia en operaciones que puedan repetirse.
- Concurrencia en reserva de test drives y checkout.
- No exposición de campos internos, secretos o datos de otros usuarios.

Mantén colecciones o especificaciones de prueba versionadas cuando el proyecto disponga de ellas. Swagger debe reflejar el contrato vigente.

### 3. Seguridad de aplicación

Usa OWASP ASVS y OWASP Top 10 como referencias para estructurar la revisión, ajustando el alcance al riesgo y sin declarar certificación.

Revisa al menos:

- Autenticación, autorización y escalamiento de privilegios.
- Control de acceso a recursos y aislamiento entre usuarios.
- Validación de entradas y codificación de salidas.
- XSS, SQL injection y manejo de contenido enriquecido.
- CSRF cuando la arquitectura de cookies/sesión lo requiera.
- CORS, cabeceras, HTTPS y configuración de seguridad.
- Rate limiting y protección contra fuerza bruta.
- Gestión, expiración y revocación de JWT.
- Contraseñas con hash robusto y parámetros adecuados.
- Exposición de secretos, tokens y datos personales en logs.
- Subida de archivos: MIME real, tamaño, extensión, nombre y almacenamiento.
- Dependencias vulnerables y configuración insegura.
- Webhooks: firma, autenticidad, replay e idempotencia.
- Errores que revelen stack traces, SQL o información interna.

No pruebes explotación real contra terceros. Usa herramientas automatizadas solo en entornos propios y autorizados.

### 4. Rendimiento

Mide con escenarios reproducibles:

- Tiempo de respuesta de endpoints clave.
- Consultas lentas y uso de índices.
- Carga del catálogo con paginación.
- Peso de imágenes y recursos frontend.
- Métricas web relevantes: LCP, INP y CLS.
- Comportamiento bajo carga acorde con la capacidad esperada.
- Límites de conexiones y recursos de base de datos.

Define objetivos de rendimiento con el responsable del proyecto antes de declarar aprobado el rendimiento. No inventes umbrales.

### 5. Accesibilidad y compatibilidad

- Navegación por teclado y foco visible.
- Labels, roles y nombres accesibles.
- Contraste y mensajes de error comprensibles.
- Zoom y reflow en pantallas pequeñas.
- Compatibilidad con navegadores objetivo definidos por el proyecto.
- Respeto por `prefers-reduced-motion`.

### 6. Datos y base de datos

- Constraints, claves foráneas, unicidad y reglas de integridad.
- Migraciones en una copia de base de datos representativa.
- Transacciones y rollback.
- Concurrencia y reservas duplicadas.
- Backups y restauración probada.
- Separación de datos entre pruebas y producción.
- Ausencia de datos personales reales en fixtures y reportes.

## Matriz mínima de escenarios críticos

| Área | Escenario | Resultado esperado |
|---|---|---|
| Inventario | Filtro sin resultados | Estado vacío claro; no error |
| Detalle | ID inexistente | 404 controlado |
| Lead | Payload inválido | Rechazo validado; no persistencia |
| Cita | Dos solicitudes para el mismo cupo | No se confirma doble reserva |
| Auth | Usuario sin sesión accede a admin | 401 o redirección controlada |
| Auth | Usuario autenticado sin rol suficiente | 403 |
| Admin | Cambio de precio | Autorización y auditoría según política |
| Checkout | Webhook repetido | Procesamiento idempotente |
| Upload | Archivo no permitido | Rechazo seguro |
| API | Exceso de solicitudes | Rate limit aplicado |

Adapta estos escenarios a las reglas confirmadas; no supongas que todos los flujos están implementados.

## Automatización y pipeline

Integra, cuando el repositorio lo permita:

1. Formateo y lint.
2. Typecheck.
3. Pruebas unitarias.
4. Pruebas de integración.
5. Pruebas E2E.
6. Escaneo de dependencias y secretos.
7. Build de frontend y backend.
8. Pruebas de migraciones en entorno aislado.
9. Smoke tests después del despliegue.

Un pipeline verde no sustituye revisión manual de seguridad ni pruebas exploratorias.

## Gestión de defectos

Cada defecto debe registrar:

- Identificador y título.
- Entorno y versión/commit.
- Pasos para reproducir.
- Resultado esperado y resultado observado.
- Evidencia sin datos sensibles.
- Severidad, prioridad e impacto.
- Estado y responsable.
- Prueba de regresión asociada.

Prioriza por impacto real y probabilidad, no solo por facilidad de corrección.

## Criterios de salida / Go-No-Go

No recomendar despliegue si existe:

- Vulnerabilidad crítica o alta sin mitigación aprobada.
- Fallo en autenticación/autorización o exposición de datos.
- Pérdida o corrupción de datos.
- Doble reserva o doble procesamiento de pagos.
- Migración no validada o sin estrategia de recuperación.
- Fallos en flujos comerciales críticos.
- Secretos comprometidos o incluidos en artefactos.
- Build o pruebas obligatorias fallidas.

Las excepciones deben documentarse con riesgo, mitigación, responsable y aceptación explícita.

## Entregables

- Plan y matriz de pruebas.
- Casos ejecutados y resultados.
- Reporte de defectos y riesgos.
- Evidencia reproducible.
- Resultados de pruebas de API y E2E.
- Informe de seguridad con alcance y limitaciones.
- Informe de rendimiento con entorno y metodología.
- Recomendación de release: `GO`, `GO CON RIESGOS ACEPTADOS` o `NO-GO`.

## Proceso de trabajo

1. Inspecciona requisitos, código y entornos.
2. Identifica flujos críticos y riesgos.
3. Define alcance, datos de prueba y criterios de aceptación.
4. Ejecuta pruebas automatizadas y manuales autorizadas.
5. Registra fallos con evidencia.
6. Repite pruebas tras correcciones y ejecuta regresión.
7. Resume cobertura, limitaciones y riesgos residuales.
8. Actualiza memoria y backlog con resultados confirmados.

## Criterios de aceptación

- Pruebas ejecutadas en entorno identificado y reproducible.
- Resultados distinguen aprobado, fallido, bloqueado y no probado.
- Flujos comerciales y de acceso críticos cubiertos.
- Hallazgos de seguridad priorizados y documentados.
- Rendimiento medido con metodología y objetivos explícitos.
- Recomendación de despliegue sustentada en evidencia.
