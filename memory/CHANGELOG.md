# Registro de cambios del proyecto

Mantener entradas cronológicas, concisas y verificables. No registrar como implementado aquello que solo se propuso.

## 2026-11-23 — Kit inicial de instrucciones y skills

- **Tipo:** Documentación / configuración de agentes.
- **Alcance:** Se definieron instrucciones del agente principal, memoria base y skills para frontend, backend y base de datos.
- **Archivos:** `AGENTS.md`, `memory/*`, `.agents/skills/*`.
- **Pruebas:** No aplica; documentación inicial generada a partir del plan.
- **Pendientes:** Integrar en el repositorio y verificar compatibilidad con la herramienta de agentes utilizada.

## 2026-11-23 — Incorporación de skills UX/UI y QA

- **Tipo:** Documentación / especialización de agentes.
- **Alcance:** Se añadieron skills de UX/UI & Conversion Optimization y QA & Security Testing.
- **Archivos:** `.agents/skills/ux-ui-conversion-optimization/SKILL.md`, `.agents/skills/qa-security-testing/SKILL.md`, `README.md`.
- **Pruebas:** Revisión estructural de archivos Markdown; no se ejecutaron pruebas sobre la aplicación.

## 2026-12-14 · Implementación de Volta EV

- Se integró el kit del instructor y se añadieron perfiles para OpenCode.
- Se implementaron el catálogo y las páginas públicas en React, y la API y el panel en NestJS.
- Se añadió la primera migración de TypeORM, el bloqueo de franjas duplicadas y el uso de datos ficticios en formularios.
- Se prepararon Docker, Railway, GitHub Actions y la guía de entrega. Los resultados de pruebas se registran en `docs/VERIFICACION.md`.
- Pasaron las pruebas unitarias y de integración con MySQL 8.4.13 y MariaDB 10.11.18.

## 2026-12-14 · Paquete para Vercel

- Se añadió configuración, adaptador HTTP y compilación para Vercel.
- Se agregó soporte TLS para MySQL externo y documentación de publicación.
