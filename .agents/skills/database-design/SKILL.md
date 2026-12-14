# Skill: Diseño y administración de base de datos MySQL

## Propósito

Diseñar un modelo relacional íntegro, seguro y mantenible para el concesionario de vehículos eléctricos, implementado con MySQL y TypeORM.

## Activación

Usa esta skill para modelo entidad-relación, normalización, entidades TypeORM, relaciones, índices, restricciones, migraciones, consultas, rendimiento, integridad y respaldo.

## Entidades conceptuales del plan

El plan identifica inicialmente:

- `Vehicle`
- `TestDrive`
- `Lead` / `Cotizacion`
- `User` / `Cliente`
- `Order` / `Checkout`

Estas entidades son un punto de partida, no un modelo físico definitivo. Evalúa si `User` y `Cliente` deben separarse, y si cotización y lead deben ser entidades distintas según el flujo comercial real.

## Modelado

1. Levanta requisitos y reglas de negocio antes de crear tablas.
2. Identifica entidades, atributos, claves candidatas y relaciones.
3. Define cardinalidades y opcionalidad.
4. Normaliza para evitar duplicidad y anomalías; desnormaliza solo con justificación.
5. Define tipos según dominio y precisión.
6. Añade restricciones `NOT NULL`, `UNIQUE`, `CHECK` cuando la versión de MySQL las soporte y claves foráneas.
7. Define política de borrado: restringir, cascada o borrado lógico según el ciclo de vida.
8. Documenta estados y transiciones.

## Consideraciones por dominio

### Vehicles
- PK estable (por ejemplo, UUID o entero, según estándar del proyecto).
- SKU único.
- Marca, modelo, año y precio con tipos adecuados.
- Dinero en `DECIMAL`, nunca `FLOAT`/`DOUBLE`.
- Autonomía en km, batería en kWh y potencia de carga en kW con unidades explícitas.
- Imágenes normalizadas en tabla relacionada si requieren orden, texto alternativo o metadatos; JSON solo si el patrón de consulta lo justifica.
- Especificaciones JSON solo para atributos flexibles; no ocultes en JSON campos que deban filtrarse o indexarse con frecuencia.
- Estado de inventario y destacado con reglas claras.

### TestDrives
- Relación con vehículo y cliente/solicitante.
- Fecha/hora con política explícita de zona horaria.
- Estado controlado.
- Restricción o estrategia transaccional para evitar reservas duplicadas.
- Registrar creación y cambios relevantes.

### Leads y quotes
- Define si un lead puede tener varias cotizaciones.
- Conserva snapshot de precio y supuestos usados al cotizar para trazabilidad.
- Distingue datos de contacto, etapa comercial y cálculo financiero.
- Aplica política de retención y acceso a datos personales.

### Users/Clients
- Email normalizado y único cuando corresponda.
- `passwordHash`, nunca password.
- Roles y estados controlados.
- Índices solo para patrones de consulta reales.
- No dupliques información personal sin necesidad.

### Orders/Checkout
- Identificador interno y referencia externa del proveedor.
- Estado de orden separado del estado de pago si sus ciclos de vida difieren.
- Monto `DECIMAL` y moneda explícita.
- Idempotency key o referencia única para evitar cobros/reservas duplicados.
- No almacenar PAN, CVV ni datos sensibles de tarjeta.

## Tipos y convenciones

- Dinero: `DECIMAL(p,s)` con precisión y escala definidas por moneda.
- Fechas: define UTC o zona horaria de negocio y sé consistente.
- Booleanos/estados: elige `BOOLEAN/TINYINT` o catálogo/enum según evolución y consultas.
- Textos: longitudes acotadas cuando exista límite de negocio.
- Identificadores: mantén una estrategia consistente en todas las tablas.
- Nombres: convenciones uniformes para tablas, columnas, índices y FK.
- Charset/collation: usa `utf8mb4` y una collation compatible con los requisitos de búsqueda.

## TypeORM y migraciones

- Usa entidades TypeORM con relaciones explícitas y tipos precisos.
- Evita `eager` indiscriminado y consultas N+1.
- Controla carga de relaciones con `select`/`relations` o QueryBuilder.
- Crea índices basados en consultas reales: filtros de catálogo, SKU, estado, fechas y claves foráneas.
- Genera y revisa migraciones; nunca aceptes una migración generada sin inspeccionarla.
- No uses `synchronize: true` en producción.
- Toda modificación de esquema debe tener plan de migración y, cuando aplique, rollback.
- Para cambios grandes, usa estrategia expand/contract compatible con despliegues graduales.

## Integridad y concurrencia

- Las reglas críticas deben vivir en backend y reforzarse con constraints.
- Usa transacciones para operaciones que actualizan varias tablas.
- Evita confiar en una comprobación previa aislada para disponibilidad; protege contra carreras.
- Define `ON DELETE` conscientemente.
- Considera soft delete solo si hay necesidad de auditoría/recuperación; evita que complique todas las consultas sin motivo.

## Seguridad y privacidad

- Aplica mínimo privilegio a usuarios de base de datos.
- Separa credenciales de migración y runtime si la operación lo requiere.
- No incluyas credenciales en repositorio.
- No expongas dumps con datos reales.
- Enmascara datos personales en entornos no productivos.
- Define backup, cifrado, retención y pruebas de restauración.
- Registra auditoría de operaciones administrativas que afecten inventario, reservas o pagos.

## Consultas y rendimiento

- Inspecciona `EXPLAIN` para consultas relevantes.
- Evita `SELECT *` en consultas de alto tráfico si aumenta transferencia innecesaria.
- Pagina resultados y limita tamaños.
- Indexa con base en filtros y ordenamientos reales; evita índices redundantes.
- Revisa índices compuestos según orden de columnas y selectividad.
- Evita funciones sobre columnas indexadas en filtros cuando puedan impedir el uso del índice.
- Mide antes de optimizar.

## Entregables esperados

- Diagrama ER actualizado.
- Diccionario de datos.
- Entidades TypeORM.
- Migraciones revisadas.
- Índices y constraints justificados.
- Consultas principales documentadas.
- Estrategia de backup/restore.
- Pruebas de integridad y concurrencia.

## Criterios de aceptación

- Relaciones y cardinalidades corresponden a reglas confirmadas.
- Dinero usa precisión decimal y moneda explícita.
- Integridad referencial y unicidad están protegidas.
- Migraciones versionadas y revisadas.
- No hay secretos ni datos reales expuestos.
- Las consultas principales tienen paginación y rendimiento razonable.
