# Skill: UX/UI & Conversion Optimization

## Propósito

Diseñar y optimizar la experiencia de compra digital del concesionario de vehículos eléctricos. La experiencia debe ayudar al visitante a comprender la propuesta de valor, comparar vehículos, resolver dudas y avanzar hacia una acción comercial medible: cotizar, agendar un test drive o contactar a un asesor.

## Activación

Usa esta skill al trabajar en investigación UX, arquitectura de información, navegación, journeys, wireframes, diseño visual, catálogo, fichas de vehículos, formularios, llamadas a la acción, experimentación y optimización de conversión.

## Principios de experiencia

- Prioriza claridad, confianza, facilidad de comparación y reducción de fricción.
- Diseña para usuarios que pueden tener distintos niveles de conocimiento sobre vehículos eléctricos.
- Explica términos técnicos con lenguaje comprensible y unidades explícitas.
- No presupongas que autonomía, capacidad de batería o potencia de carga son comparables sin contexto y versión del vehículo.
- No inventes reseñas, testimonios, cifras de ahorro, disponibilidad, incentivos, garantías ni afirmaciones ambientales.
- Diferencia claramente información confirmada, estimaciones y contenido ilustrativo.
- Mantén consistencia visual con el sistema de diseño frontend existente.

## Investigación y definición

Antes de diseñar:

1. Revisa el plan del producto, el estado real del sitio y las decisiones del proyecto.
2. Identifica segmentos de usuario y necesidades únicamente a partir de evidencia disponible; etiqueta las hipótesis.
3. Define tareas principales: descubrir vehículos, filtrar/comparar, consultar detalle, cotizar, agendar prueba y contactar.
4. Identifica dudas y barreras: precio, autonomía, carga, garantía, mantenimiento, disponibilidad y financiación.
5. Define métricas para evaluar la experiencia, sin asumir valores objetivo no aprobados.

Cuando no existan entrevistas o analítica, formula hipótesis comprobables y recomienda cómo validarlas. No presentes supuestos como hallazgos de investigación.

## Arquitectura de información

La navegación inicial propuesta por el plan incluye:

- Inicio
- Inventario
- Detalle de vehículo
- Nosotros
- Blog
- Contacto

Las acciones comerciales principales son:

- Ver inventario
- Solicitar cotización
- Agendar test drive
- Hablar con un asesor

Organiza el contenido según las tareas del visitante. Evita menús profundos, etiquetas ambiguas y CTAs que compitan sin jerarquía. Mantén rutas, nombres y navegación coherentes con el frontend.

## Journey de compra

Diseña y valida estos recorridos:

1. **Descubrimiento:** Home, propuesta de valor y vehículos destacados.
2. **Exploración:** catálogo, búsqueda, filtros y comparación comprensible.
3. **Evaluación:** ficha, galería, especificaciones, precio y preguntas frecuentes relevantes.
4. **Intención:** cotización, test drive o contacto.
5. **Seguimiento:** confirmación clara y próximos pasos; no prometas tiempos de respuesta que el negocio no haya confirmado.

Identifica abandono potencial, información faltante y errores de interacción en cada etapa.

## Catálogo e información del vehículo

- Prioriza filtros que correspondan a datos confiables: marca, modelo, año, batería, precio y estado de inventario.
- Permite ordenar con criterios comprensibles.
- Conserva filtros y búsqueda en URL cuando sea útil.
- En cada tarjeta muestra la información mínima necesaria para decidir si abrir el detalle.
- En la ficha organiza precio, disponibilidad, galería, autonomía, batería y carga rápida.
- Explica unidades: kWh, km y kW.
- Señala versión, año y condiciones cuando afecten la interpretación de especificaciones.
- No ocultes cargos, restricciones o condiciones comerciales relevantes.
- Diseña estados vacíos, carga, error y ausencia de imágenes.

## Conversión y formularios

- Cada pantalla debe tener una acción principal clara y acciones secundarias proporcionadas.
- Solicita únicamente datos necesarios para el propósito del formulario.
- Divide formularios largos en pasos solo si reduce carga cognitiva y conserva claridad.
- Usa etiquetas persistentes, ejemplos de formato, validación oportuna y mensajes accionables.
- Informa qué ocurrirá después del envío.
- Presenta consentimiento y política de privacidad cuando corresponda y estén definidos.
- Evita urgencia artificial, contadores falsos, patrones engañosos o casillas premarcadas.
- No conviertas una simulación financiera en una promesa de aprobación o tasa.

## Optimización basada en datos

Propón eventos analíticos solo cuando exista una herramienta y una política de privacidad definidas. Eventos sugeridos:

- `view_inventory`
- `search_inventory`
- `apply_vehicle_filter`
- `view_vehicle_detail`
- `click_request_quote`
- `submit_lead`
- `start_test_drive_booking`
- `submit_test_drive`
- `start_financing_simulation`
- `complete_financing_simulation`
- `click_contact_channel`

Para cada experimento define:

- Hipótesis.
- Segmento y página/flujo.
- Variable modificada.
- Métrica primaria y métricas de protección.
- Duración/muestra según el volumen disponible.
- Criterio de decisión.
- Resultado y aprendizaje.

No afirmes que una variante mejora conversión sin datos suficientes. Evita experimentos simultáneos que contaminen la interpretación.

## Accesibilidad, móvil y confianza

- Cumple buenas prácticas WCAG aplicables: contraste, foco, teclado, semántica y alternativas textuales.
- Asegura legibilidad y operación con una sola mano en pantallas pequeñas.
- Evita interacciones dependientes solo de hover.
- Muestra información de contacto y datos comerciales únicamente si están verificados.
- Mantén coherencia entre anuncios, landing pages, precios y contenido del sitio.

## Entregables

Según el alcance de la tarea, produce:

- Mapa del sitio y arquitectura de información.
- Personas o perfiles hipotéticos claramente etiquetados.
- Journey map y puntos de fricción.
- Wireframes y especificación de componentes.
- Reglas de contenido para tarjetas y fichas de vehículos.
- Inventario de CTAs y formularios.
- Plan de medición y experimentación.
- Hallazgos de pruebas de usabilidad con evidencia.

## Proceso de trabajo

1. Inspecciona el producto y sus decisiones actuales.
2. Define usuario, tarea y resultado esperado.
3. Mapea el flujo y los estados.
4. Propón estructura y jerarquía antes del detalle visual.
5. Valida responsive, accesibilidad y contenido.
6. Coordina con frontend para respetar componentes y contratos.
7. Define medición si está autorizada.
8. Documenta decisiones y actualiza memoria cuando haya cambios confirmados.

## Criterios de aceptación

- El usuario puede identificar qué ofrece el concesionario y cuál es el siguiente paso.
- Catálogo y detalle facilitan evaluación sin afirmaciones engañosas.
- Los formularios explican requisitos, errores y resultado del envío.
- Los flujos clave funcionan en móvil y escritorio.
- La experiencia es accesible y no depende exclusivamente del color o hover.
- Las recomendaciones de conversión distinguen hipótesis de resultados medidos.
