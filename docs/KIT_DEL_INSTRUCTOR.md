# Kit de agentes — Concesionario de vehículos eléctricos

Este paquete define instrucciones para un agente principal, una memoria operativa del proyecto y tres skills especializadas.

## Instalación

Copia el contenido de este directorio a la raíz del repositorio del proyecto. Conserva la estructura:

```text
AGENTS.md
memory/
  PROJECT_MEMORY.md
  DECISIONS.md
  CHANGELOG.md
  BACKLOG.md
.agents/
  skills/
    frontend-design/SKILL.md
    backend-development/SKILL.md
    database-design/SKILL.md
    ux-ui-conversion-optimization/SKILL.md
    qa-security-testing/SKILL.md
```

Si tu herramienta de agentes utiliza otra convención para descubrir skills, adapta únicamente la ubicación; conserva el contenido.

## Archivos principales

- `AGENTS.md`: instrucciones permanentes del agente principal y reglas de coordinación.
- `memory/PROJECT_MEMORY.md`: contexto vigente y resumido del proyecto.
- `memory/DECISIONS.md`: decisiones arquitectónicas confirmadas y pendientes.
- `memory/CHANGELOG.md`: registro cronológico de cambios relevantes.
- `memory/BACKLOG.md`: tareas, riesgos y preguntas pendientes.
- `frontend-design`: diseño e implementación de la experiencia React.
- `backend-development`: arquitectura y desarrollo de la API NestJS.
- `database-design`: modelado relacional, TypeORM y migraciones MySQL.
- `ux-ui-conversion-optimization`: arquitectura de información, journey de compra, catálogo y conversión.
- `qa-security-testing`: pruebas funcionales/API/E2E, seguridad, rendimiento y criterios de release.

## Actualización de memoria

La memoria no se actualiza por sí sola por el mero hecho de existir estos archivos. El agente debe cumplir el protocolo de `AGENTS.md`: revisar los archivos al iniciar una tarea y actualizarlos al terminar cuando haya cambios confirmados. Para automatizarlo, configura tu herramienta para cargar `AGENTS.md` como instrucciones del repositorio y ejecutar una revisión de memoria al cerrar cada tarea o pull request.

## Alcance y decisiones no confirmadas

El plan fuente propone Stripe o MercadoPago, Cloudinary o S3, Tailwind o CSS propio y varios proveedores de despliegue. Ninguna alternativa está confirmada. No inventes una selección: registra la decisión cuando el responsable del proyecto la confirme.

El plan no especifica moneda, país de operación, reglas tributarias, proveedor de correo, disponibilidad real del inventario, políticas de privacidad ni reglas de financiación. Deben definirse antes de implementar esos flujos en producción.
