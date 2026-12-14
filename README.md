# Volta EV

Proyecto final de trimestre del Laboratorio 2 de Diseño Web del SENA. Concesionario eléctrico ficticio con inventario, pruebas de manejo, cotizaciones, contacto, guía eléctrica, simulador y administración.

**Aprendiz** Joiner Arrieta · **Ficha** 3174837

## Arranque en Windows

Instala Node.js 22, Git y Docker Desktop. Extrae el ZIP y abre la carpeta `volta-ev` en VS Code. Ejecuta en una terminal de PowerShell situada en esa carpeta.

```powershell
Copy-Item .env.example .env
docker compose up -d --wait db
npm ci
npm run build
npm start
```

Abre [Volta EV](http://localhost:3000), [Swagger](http://localhost:3000/api/docs) o [Administración](http://localhost:3000/admin). Usa el correo y contraseña de tu archivo `.env` para el panel. La migración de TypeORM crea las tablas y cuatro vehículos de prueba al iniciar.

Si ya tienes un servidor MySQL local, crea una base vacía llamada `volta`, actualiza la URL de conexión en `.env` y sigue los pasos desde `npm ci`. El usuario necesita permisos para crear tablas y ejecutar consultas en esa base. Codifica los caracteres especiales de la contraseña si la escribes dentro de la URL.

Para editar con recarga automática, ejecuta `npm run dev:api` y `npm run dev:web` en terminales distintas. Abre la URL que imprima Vite. Reinicia el servidor de API cuando cambies un archivo del backend.

## Código y documentación

| Carpeta o archivo | Contenido |
| --- | --- |
| `web/` | React, Vite, Tailwind, páginas e imágenes |
| `server/` | NestJS, Swagger, autorización, servicio, entidades y migración |
| `shared/` | Esquemas Zod y lógica compartida del simulador |
| `AGENTS.md` y `.agents/skills/` | Agente principal y cinco perfiles del ZIP del instructor |
| `memory/` | Estado técnico, decisiones, historial y pendientes |
| `docs/` | Ficha de diseño, prompts, evidencia y pasos de entrega |
| `Dockerfile` y `railway.toml` | Compilación, arranque y verificación de salud para Railway |
| `.github/workflows/ci.yml` | Compilación y pruebas con MySQL 8.4 en GitHub Actions |

## Entrega

- [Actualizar GitHub y desplegar en Vercel](docs/ENTREGA_VERCEL.md)
- [Subir a GitHub y desplegar en Railway](docs/ENTREGA_GITHUB_RAILWAY.md)
- [Requisitos del PDF y recorrido de evaluación](docs/VERIFICACION.md)
- [Prompt maestro y micro-prompts](docs/PROMPT_MAESTRO.md)
- [Cómo usar los agentes en OpenCode](docs/USO_DE_AGENTES.md)
- [Sistema de diseño y fuentes de imágenes](docs/SISTEMA_DE_DISENO.md)

Usa datos ficticios con correo `@example.com`. La demostración registra solicitudes en MySQL. Los precios y fichas son ilustrativos. El simulador utiliza una tasa ingresada por quien hace el ejercicio. Los pagos, los correos transaccionales y el registro de cuentas de clientes quedan fuera de la entrega académica.
