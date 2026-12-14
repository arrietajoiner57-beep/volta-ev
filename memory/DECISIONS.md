# Registro de decisiones arquitectónicas

> No convertir recomendaciones en decisiones. Toda decisión material requiere confirmación del responsable o evidencia inequívoca en el repositorio.

## D-001 — Stack tecnológico inicial

- **Estado:** PROPUESTA POR EL PLAN
- **Fecha:** 2026-11-23
- **Contexto:** Definición inicial de arquitectura para el concesionario EV.
- **Decisión propuesta:** Node.js 20+, NestJS, React 18, Vite, TypeScript, TanStack Query, MySQL, TypeORM, JWT, bcryptjs y Zod.
- **Consecuencias:** Separación SPA/API REST; contratos explícitos entre frontend y backend.
- **Nota:** Verificar versiones y dependencias reales del repositorio antes de implementar.

## D-002 — Proveedor de pagos

- **Estado:** PENDIENTE
- **Contexto:** El plan menciona Stripe o MercadoPago según región.
- **Decisión:** No seleccionada.
- **Pendiente:** Confirmar país de operación, moneda, disponibilidad, comisiones y requisitos de integración.

## D-003 — Almacenamiento de imágenes

- **Estado:** PENDIENTE
- **Contexto:** El plan menciona Cloudinary o AWS S3.
- **Decisión:** No seleccionada.
- **Pendiente:** Comparar transformación de imágenes, costos, seguridad, CDN y operación.

## D-004 — Estilos frontend

- **Estado:** PENDIENTE
- **Contexto:** El plan permite Tailwind CSS o CSS propio.
- **Decisión:** No seleccionada.
- **Pendiente:** Inspeccionar dependencias y sistema visual antes de elegir.

## D-005 — Despliegue

- **Estado:** PENDIENTE
- **Contexto:** El plan menciona Render, Railway o Fly.io más MySQL.
- **Decisión:** No seleccionada.
- **Pendiente:** Confirmar presupuesto, región, backups, redes, secretos y pipeline.

## D-006 — Arquitectura de la entrega académica

- **Estado:** CONFIRMADA por la implementación
- **Fecha:** 2026-12-14
- **Contexto:** Proyecto multipágina para publicar desde un único repositorio.
- **Decisión:** React/Vite con Tailwind y NestJS detrás de un mismo dominio, con MySQL y TypeORM como persistencia. Imágenes locales obtenidas de URLs documentadas, sin cuenta externa de almacenamiento.
- **Consecuencias:** Railway necesita un servicio web y un servicio MySQL en el mismo proyecto. El frontend usa rutas History API y Nest entrega su index al abrir un enlace directo.

## D-007 — Reglas de la demostración

- **Estado:** CONFIRMADA por la implementación
- **Fecha:** 2026-12-14
- **Contexto:** Flujos de prueba sin reglas comerciales aprobadas.
- **Decisión:** Valores ilustrativos en COP, huso horario de Colombia, agenda única, citas de lunes a sábado con 60 días de horizonte y correos `@example.com`. La persona que prueba el simulador introduce la tasa efectiva anual.
- **Consecuencias:** Una restricción de MySQL impide dos solicitudes activas en la misma franja. Cancelar libera la franja. El administrador se define por entorno. Los pagos y el alta de clientes quedan pendientes de definición comercial.

## D-008 — Plataforma documentada para la entrega

- **Estado:** CONFIRMADA por la configuración del repositorio
- **Fecha:** 2026-12-14
- **Contexto:** El aprendiz necesita subir el repositorio a GitHub y publicar un dominio accesible.
- **Decisión:** Se documenta GitHub para código y CI y Railway para la aplicación y MySQL.
- **Consecuencias:** La publicación y sus costos dependen de la cuenta del aprendiz. Docker Compose cubre el arranque local.

## D-009 — Entrega alternativa en Vercel

- **Estado:** CONFIRMADA por la configuración del ZIP
- **Fecha:** 2026-12-14
- **Decisión:** Servir React como archivos estáticos y NestJS en una función Node.js sobre el mismo dominio. Mantener MySQL externo con verificación TLS.
- **Consecuencia:** El proyecto requiere la URI y credenciales de MySQL en las variables de Vercel. El arranque convencional sigue disponible para ejecución local y Docker.
