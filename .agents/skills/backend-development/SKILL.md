# Skill: Desarrollo Backend NestJS

## Propósito

Diseñar y desarrollar la API REST del concesionario EV usando Node.js 20+, NestJS, TypeScript, MySQL y TypeORM, con autenticación, autorización, validación y documentación.

## Activación

Usa esta skill para módulos NestJS, controladores, servicios, DTO/esquemas, endpoints, autenticación, integraciones, lógica de negocio, pruebas y despliegue backend.

## Estructura sugerida

Organiza módulos por dominio, por ejemplo:

- `vehicles`
- `test-drives`
- `leads`
- `quotes` o `financing`
- `orders` / `checkout`
- `auth`
- `users`
- `admin`
- `blog` (si se gestiona desde el sistema)
- `common` para filtros, guards, interceptors y utilidades transversales.

Respeta la estructura existente del repositorio si es coherente.

## Capas y responsabilidades

- Controller: HTTP, parámetros, códigos de estado y documentación.
- Service: reglas de negocio y orquestación.
- Repository/TypeORM: persistencia y consultas.
- Schemas/DTO: validación y contratos.
- Guards/policies: autenticación y autorización.
- Integrations: pasarela, correo y almacenamiento externos.

No introduzcas lógica de negocio compleja en controladores.

## API y contratos

Endpoints iniciales del plan:

- `GET /api/vehiculos`: filtros, búsqueda, paginación y ordenamiento permitido.
- `GET /api/vehiculos/:id`: detalle público.
- `POST /api/citas`: crear solicitud de test drive.
- `POST /api/leads`: crear lead/cotización.
- `POST /api/checkout`: iniciar proceso de pago/reserva cuando se confirme su alcance.
- `POST /api/auth/login`, `POST /api/auth/registro`, `GET /api/auth/me`.
- CRUD `/api/admin/vehiculos`.

Usa DTOs tipados, respuestas consistentes, códigos HTTP apropiados y Swagger/OpenAPI. Versiona la API si el proyecto lo requiere.

## Validación

- El plan propone Zod. Verifica si ya existe una integración NestJS para Zod antes de agregar otra.
- Valida body, params, query y archivos.
- Normaliza email, strings y filtros.
- Define límites para paginación, longitud de campos y payloads.
- Nunca uses validación del frontend como única barrera.

## Autenticación y autorización

- Hash de contraseñas con bcryptjs; nunca almacenes contraseñas reversibles o en texto plano.
- Usa JWT con expiración y configuración explícita de issuer/audience si corresponde.
- No hardcodees secretos. Lee secretos desde variables de entorno/secret manager.
- Define roles y permisos mínimos; el plan solo menciona `rol`, no define la matriz de permisos.
- Protege cada endpoint administrativo con guard y autorización en servidor.
- Considera rotación/revocación de tokens y estrategia segura de almacenamiento según el cliente.
- Responde de forma que reduzca enumeración de cuentas.
- Aplica rate limiting y controles antiabuso a login y formularios públicos.

## Reglas de negocio críticas

### Vehículos
- Define estados de inventario explícitos y transiciones permitidas.
- Valida SKU único.
- Valida precio, año y especificaciones con reglas acordadas.
- No presentes un vehículo como disponible sin fuente de inventario confiable.

### Test drives
- Verifica vehículo, fecha, horario, sede y disponibilidad en backend.
- Evita doble reserva mediante transacciones, restricciones o bloqueo apropiado.
- Define zona horaria y reglas de cancelación antes de producción.
- Mantén estados permitidos y audita cambios relevantes.

### Leads y cotizaciones
- Registra fuente/canal solo si se define el modelo.
- Minimiza datos personales y limita su acceso.
- Distingue cotización estimada de oferta contractual.
- Evita crear registros duplicados por reintentos cuando aplique; considera idempotencia.

### Simulador de financiación
- Implementa la fórmula solo después de acordar tasa, periodicidad, método, enganche, cargos y redondeo.
- Documenta supuestos y devuelve desglose entendible.
- Marca los resultados como estimaciones sujetas a aprobación.
- No inventes tasas ni presentes resultados como aprobación crediticia.

### Checkout/pagos
- No marques una orden como pagada por una redirección del navegador.
- Verifica webhooks con firma del proveedor.
- Diseña operaciones idempotentes y registra identificadores de transacción.
- Maneja estados de pago y conciliación.
- No almacenes datos de tarjeta; delega el procesamiento al proveedor certificado.
- Implementa solo cuando se confirme pasarela, país, moneda y alcance.

## Seguridad y observabilidad

- Configura CORS por allowlist y entorno.
- Usa Helmet y cabeceras apropiadas.
- Configura límites de request y upload.
- Evita SQL injection usando TypeORM/consultas parametrizadas.
- Evita exposición masiva de entidades; usa response DTOs.
- Maneja excepciones con filtros globales sin filtrar secretos o stack traces.
- Logs estructurados, correlation/request ID y redacción de datos sensibles.
- No registres contraseñas, JWT, secretos, datos de pago ni payloads personales completos.
- Define health checks y manejo de fallos de dependencias externas.

## Pruebas

- Unitarias para reglas de negocio.
- Integración para repositorios y servicios.
- E2E para flujos críticos: catálogo, lead, cita, login y administración.
- Casos negativos: datos inválidos, no autenticado, sin permisos, duplicados y concurrencia.
- Usa una base de datos de pruebas aislada y datos sintéticos.

## Migraciones y configuración

- Usa migraciones TypeORM versionadas.
- No uses `synchronize: true` en producción.
- Mantén `.env.example` actualizado sin credenciales reales.
- Valida configuración al arrancar y falla de forma segura si falta una variable obligatoria.
- Documenta ejecución de migraciones, backups y rollback.

## Proceso

Inspeccionar → diseñar contrato → implementar módulo → migración → pruebas → Swagger → revisar seguridad → actualizar memoria.

## Criterios de aceptación

- Contratos validados y documentados.
- Autorización comprobada en servidor.
- Reglas críticas protegidas ante concurrencia y reintentos.
- Pruebas relevantes ejecutadas.
- No hay secretos en código ni logs.
- Migraciones reversibles cuando sea viable.
