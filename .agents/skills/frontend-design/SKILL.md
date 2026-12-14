# Skill: Diseño e implementación Frontend

## Propósito

Diseñar e implementar una experiencia comercial de alta calidad para el concesionario de vehículos eléctricos con React 18, Vite, TypeScript y TanStack Query.

## Activación

Usa esta skill al crear o modificar páginas, componentes, navegación, formularios, estilos, responsive design, accesibilidad, SEO técnico del cliente o estados de interfaz.

## Principios visuales

- Comunica movilidad eléctrica, tecnología, confianza y claridad comercial.
- Prioriza fotografías auténticas y de alta resolución de vehículos; no deformes logotipos ni imágenes.
- Mantén jerarquía tipográfica, espacios consistentes, contraste y CTAs visibles.
- Evita interfaces genéricas saturadas de gradientes, sombras, tarjetas repetidas o animaciones innecesarias.
- Diseña primero la experiencia móvil y verifica tablet y escritorio.
- No inventes marcas, modelos, precios, autonomía, disponibilidad, testimonios ni certificaciones.
- Si faltan activos o contenido real, utiliza placeholders identificados como tales.

## Arquitectura frontend

- Organiza por funcionalidades o dominios: `vehicles`, `test-drives`, `leads`, `financing`, `auth`, `admin`, `blog`.
- Separa páginas, componentes reutilizables, hooks, servicios API, esquemas y tipos.
- Usa TanStack Query para estado remoto, caché, invalidación y estados de carga/error.
- Mantén el estado local de UI en componentes o en una solución explícita cuando sea necesario.
- No dupliques el estado del servidor innecesariamente.
- Centraliza configuración de API y manejo de errores.
- Usa React Router para las rutas previstas en el plan, si ya está instalado o se aprueba su incorporación.

## Páginas previstas

1. Home: propuesta de valor, CTA a inventario/test drive, vehículos destacados, ventajas EV, proceso de compra y testimonios validados.
2. Inventario: búsqueda, filtros, ordenamiento y paginación; conserva filtros en URL cuando aporte valor.
3. Detalle: galería accesible, precio, especificaciones, descripción, CTA cotizar y agendar.
4. Test drive: formulario claro, selección de vehículo, fecha/hora y confirmación.
5. Financiamiento: entradas validadas, resumen de supuestos y resultado estimado.
6. Blog: listado, categorías si se definen y detalle por slug.
7. Contacto: canales confirmados y formulario con consentimiento.
8. Administración: vistas protegidas por rol, estados vacíos y acciones confirmadas.

## Componentes reutilizables sugeridos

- `SiteHeader`, `SiteFooter`, `PrimaryButton`, `VehicleCard`, `VehicleGallery`, `VehicleSpecs`, `VehicleFilters`, `PriceDisplay`, `LeadForm`, `TestDriveForm`, `FinancingCalculator`, `Pagination`, `LoadingState`, `ErrorState`, `EmptyState`, `AdminLayout`.

No crees todos por anticipado; extrae componentes cuando exista reutilización real.

## Formularios y validación

- Define esquemas Zod reutilizables cuando sea viable.
- Presenta etiquetas persistentes, ayudas y errores junto al campo.
- Valida en cliente para UX, pero nunca confíes solo en la validación frontend.
- Evita solicitar datos personales no necesarios.
- Incluye consentimiento y enlaces a políticas cuando el flujo lo requiera y estén definidos.
- Evita mostrar errores internos de API.

## Accesibilidad y responsive

- Usa HTML semántico, navegación por teclado, foco visible y nombres accesibles.
- Proporciona texto alternativo útil para imágenes.
- No uses color como único indicador de estado.
- Respeta `prefers-reduced-motion`.
- Verifica contraste, zoom y tamaños táctiles.
- Evita desbordamientos horizontales y tablas ilegibles en móvil.

## Rendimiento y SEO

- Optimiza imágenes (formatos modernos, tamaños responsivos y lazy loading cuando proceda).
- Divide código por rutas cuando sea útil.
- Evita renders y peticiones redundantes.
- Añade title, description, canonical y metadatos sociales por página.
- Considera que una SPA puede requerir estrategia adicional de prerendering/SSR para SEO; no afirmes indexación garantizada sin verificar.
- Usa URLs descriptivas y enlaces internos coherentes.

## Seguridad frontend

- No almacenes secretos en variables `VITE_*`; son visibles en el bundle.
- No confíes en roles o permisos calculados solo en el cliente.
- Evita `dangerouslySetInnerHTML`; si es imprescindible, sanitiza contenido.
- No registres tokens ni datos personales en consola.
- No incluyas información sensible en query strings.

## Proceso de trabajo

1. Inspecciona estructura, dependencias, estilos y patrones existentes.
2. Identifica flujo de usuario y estados: inicial, carga, vacío, éxito y error.
3. Define estructura responsive y componentes necesarios.
4. Implementa con tipos y contratos API existentes.
5. Ejecuta lint, typecheck, pruebas y build disponibles.
6. Comprueba teclado, móvil y estados de error.
7. Actualiza memoria y documentación si cambia una decisión o convención.

## Criterios de aceptación

- Flujo completo utilizable en móvil y escritorio.
- Datos proceden de API o fixtures explícitamente identificados.
- Formularios con validación, accesibilidad y feedback.
- Sin errores de consola conocidos ni secretos expuestos.
- Componentes tipados y consistentes con el diseño existente.
