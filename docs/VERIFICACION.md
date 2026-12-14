# Verificación del Laboratorio 2

La guía propone cinco temas. El ZIP del instructor identifica este proyecto como un concesionario de vehículos eléctricos y proporciona el protocolo de agentes aplicado en Volta EV.

| Rúbrica | Peso | Archivo o evidencia |
| --- | --- | --- |
| Economía de tokens y precisión | 25 % | Prompt maestro y tres micro-prompts. El registro de créditos e iteraciones se completa con los datos reales de la herramienta. |
| Consistencia del sistema de diseño | 25 % | Paleta HEX, Space Grotesk, DM Sans, Tailwind y cinco recursos Unsplash de 960 × 600 documentados en `SISTEMA_DE_DISENO.md`. |
| Estructura y modularidad del prompt | 25 % | Prompt con rutas, capas, componentes y contratos. Agente principal, cinco perfiles del kit y cuatro archivos de memoria. |
| Responsividad y UX | 25 % | Diseño mobile-first con navegación de teclado, etiquetas de formulario, foco visible y avisos. Comprobación de contrastes principales y de 36 vistas en Chromium. |

## Recorrido para mostrar al instructor

1. Abre Inicio y navega a **Inventario**. Busca **IONIQ**, abre la ficha y muestra autonomía, batería y carga rápida. Usa el filtro de marca y limpia los filtros.
2. Desde la ficha abre **Agendar prueba**. Comprueba la selección previa del vehículo. Completa con **Alex Demo**, **alex@example.com** y un horario futuro dentro de los próximos 60 días. Guarda la referencia y prueba repetir la misma franja.
3. En **Administración**, abre las pruebas de manejo, confirma o cancela la solicitud. Si la cancelas puedes volver a usar la franja.
4. Desde la ficha solicita una cotización con datos ficticios. Revisa su registro en **Cotizaciones y contacto**. En **Financiación**, usa una tasa de tu elección y explica que el resultado es ilustrativo.
5. Abre `/api/docs` para revisar el contrato HTTP y `/api/health` para verificar que el servicio responde conectado a la base.
6. Muestra el historial del repositorio, las pruebas en **Actions** y la ficha de diseño. Entrega el enlace de GitHub y el dominio del despliegue.

## Resultados obtenidos

- Compilación NestJS, React y Tailwind completada.
- Tres pruebas unitarias pasaron. Cubren zona horaria, validación de entradas y simulación de financiación.
- La prueba de integración pasó con MySQL 8.4.13 y MariaDB 10.11.18. Cubre migración automática, filtros, Swagger, autenticación, solicitudes simultáneas para la misma franja, liberación al cancelar y CRUD administrativo.
- En Chromium se comprobaron nueve rutas a 320, 390, 768 y 1440 px sin desbordamientos horizontales. También pasaron las pruebas de teclado, filtro de inventario, galería, preselección de vehículo, solicitud, cancelación desde administración y simulador.
- En los pares de contraste medidos, el texto principal sobre el fondo obtiene 14,72:1 y el texto secundario 6,71:1. El borde de campo sobre blanco obtiene 3,94:1 y el foco sobre fondo claro 5,63:1. Estas mediciones cubren elementos específicos del diseño.
- GitHub Actions y la publicación en Railway se verifican desde las cuentas del aprendiz.

## Modelo de datos

| Relación | Regla |
| --- | --- |
| Vehículo a cita | Un vehículo puede tener muchas citas; una cita tiene un vehículo. Borrar un vehículo con citas queda bloqueado. |
| Vehículo a solicitud | Una cotización requiere vehículo; un mensaje de contacto puede guardarse sin él. |
| Agenda | Una franja activa por fecha y hora para la sede ficticia. La cancelación libera la clave de franja. |

## Variante Vercel

- La compilación produce el sitio estático y una función Node.js bajo `.vercel/output`.
- La salida se copió a una carpeta aislada y se comprobó con un servidor HTTP local. Pasaron las rutas de React, los activos, el catálogo filtrado, Swagger, el inicio de sesión y el panel con JWT.
- Las pruebas unitarias y de integración pasaron con MySQL 8.4.13 y una conexión TLS con certificado verificado.
- Falta verificar el despliegue en una cuenta de Vercel con la base MySQL que se vaya a usar para la entrega.
