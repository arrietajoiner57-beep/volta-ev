# Memoria del proyecto

Volta EV es un concesionario ficticio para el Laboratorio 2 de Diseño Web del SENA. El PDF propone varios temas y el kit del instructor describe específicamente un concesionario eléctrico. Sus cinco archivos de especialidad y `AGENTS.md` se conservan en el repositorio. Los perfiles de `.opencode/agents/` apuntan a esos archivos.

## Arquitectura implementada

- `web/` usa React 18, Vite, TanStack Query, React Router y Tailwind CSS.
- `server/` usa NestJS, TypeORM y MySQL sobre un único puerto de aplicación. La compilación sirve la SPA y la API desde el mismo origen.
- `shared/` contiene contratos Zod y el cálculo de cuota fija. MySQL guarda inventario, solicitudes de prueba de manejo y leads. La primera migración crea el esquema y el inventario ilustrativo.
- El panel usa JWT de 30 minutos, guard en servidor, bcryptjs y una cuenta administrativa configurada por entorno. Los formularios públicos aceptan correos ficticios `@example.com`.
- El flujo comercial tiene catálogo con filtros, ficha con galería, simulador, prueba de manejo, cotización, contacto y guía educativa. El panel permite gestionar vehículos, reservas y solicitudes.
- Dockerfile y `railway.toml` preparados para Railway. GitHub Actions ejecuta build, pruebas unitarias e integración contra MySQL 8.4 cuando se sube el repositorio.
- Despliegue en Railway y publicación en GitHub pendientes desde la cuenta del aprendiz.

Consulta `docs/VERIFICACION.md` para los resultados y evidencias. Mantén esta memoria sincronizada con hechos comprobados.

## Variante Vercel

La copia de entrega para Vercel usa la misma aplicación NestJS en una función HTTP. La compilación prepara la SPA y el adaptador en `.vercel/output`. Una base MySQL externa con TLS aporta la persistencia. El repositorio original ya está en GitHub y la variante debe subirse a ese repositorio si se elige Vercel.
