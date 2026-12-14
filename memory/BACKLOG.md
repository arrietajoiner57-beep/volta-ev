# Backlog, riesgos y preguntas abiertas

## Prioridad alta — Definiciones de negocio

- [ ] Confirmar país/mercado, moneda y ámbito comercial.
- [ ] Definir si el checkout cobra el vehículo completo o solo una reserva.
- [ ] Seleccionar pasarela de pago según país, moneda y entidad comercial.
- [ ] Definir reglas de cotización, vigencia de precios y disponibilidad de inventario.
- [ ] Definir reglas del test drive: horarios, duración, sedes, cupos, confirmación y cancelación.
- [ ] Aprobar fórmula y supuestos del simulador de financiación.
- [ ] Definir política de privacidad, consentimiento, retención y tratamiento de datos.

## Prioridad alta — Arquitectura y operación

- [ ] Inspeccionar repositorio y confirmar versiones reales del stack.
- [ ] Definir roles y permisos administrativos.
- [ ] Definir proveedor de correo transaccional.
- [ ] Seleccionar almacenamiento de imágenes.
- [ ] Seleccionar proveedor de despliegue y estrategia de backups.
- [ ] Definir monitoreo, logs, alertas y manejo de incidentes.

## Prioridad media — Producto y contenido

- [ ] Obtener inventario inicial validado con fotos, precios y especificaciones oficiales.
- [ ] Definir categorías y filtros comerciales del catálogo.
- [ ] Preparar textos institucionales y contenido educativo.
- [ ] Definir testimonios con autorización verificable.
- [ ] Definir SEO, metadatos, sitemap y estrategia de indexación.

## Riesgos

- Precios, autonomía, tiempos de carga y especificaciones pueden variar por versión y condiciones; publicar solo información validada y contextualizada.
- Un simulador sin tasa, cargos y supuestos explícitos puede inducir a error.
- La disponibilidad de test drives debe controlarse en backend para evitar reservas simultáneas.
- Checkout y pagos requieren idempotencia, verificación de webhooks y conciliación.
- Los datos de leads y clientes requieren controles de acceso, minimización y protección.

## Pendientes de esta entrega

- [ ] Actualizar el repositorio GitHub del aprendiz con la variante de Vercel y revisar Actions.
- [ ] Aprovisionar MySQL externo, configurar variables de producción y verificar el dominio de Vercel.
- [ ] Registrar iteraciones y consumo observados en la herramienta de IA elegida.
- [ ] Para una operación comercial futura, definir pasarela de pagos, privacidad, disponibilidad de inventario, backups, integración de correo y registro de clientes.
