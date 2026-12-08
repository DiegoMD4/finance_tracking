# PRODUCT.md — Finance Tracking

> Documento de producto del proyecto. Describe qué hace la aplicación hoy, para
> quién, con qué reglas y qué queda explícitamente fuera del alcance actual.
> Las instrucciones técnicas para agentes viven en `AGENTS.md`.

## 1. Qué es

**Finance Tracking** es una aplicación web de finanzas personales que centraliza
cuentas bancarias, transacciones, categorías y un dashboard con métricas de
gasto. Está pensada para una persona que quiere entender su situación financiera
sin depender de una hoja de cálculo.

La app funciona como un **fullstack Next.js** (App Router): no hay backend
separado; las mutaciones son Server Actions y las lecturas son consultas Drizzle
a MySQL.

## 2. Propuesta de valor

- **Una sola vista del dinero**: balance neto, ingresos/gastos de los últimos
  seis meses, distribución de fondos y gasto por categoría.
- **Importación masiva**: subir el estado de cuenta del banco (CSV, Excel o PDF)
  y convertirlo en transacciones, con detección de duplicados y opción de
  deshacer.
- **Multi-moneda real**: cada transacción congela su tasa y su equivalente en la
  moneda por defecto, de modo que cambiar de moneda no reescribe el histórico.
- **Bilingüe**: toda la interfaz en inglés o español latinoamericano, con
  números, monedas y fechas formateados según el idioma activo.
- **Cuenta personal**: cada usuario ve únicamente sus propias cuentas,
  transacciones y categorías.

## 3. Usuarios

- Persona con una o varias cuentas bancarias que registra movimientos a mano o
  importa estados de cuenta.
- Usuario nuevo que quiere probar el producto sin registrarse (acceso **demo**).
- Usuarios de habla inglesa o hispana; el idioma se elige en Ajustes y se
  conserva en la cuenta.

## 4. Funcionalidades actuales

### 4.1 Cuenta y sesión

- Registro con nombre, correo y contraseña; inicio de sesión y cierre de sesión.
- Acceso de demostración con un usuario demo precargado.
- Sesión sin estado mediante JWT en cookie httpOnly (7 días) y contraseñas
  hasheadas con bcrypt.
- Rutas privadas protegidas por layout: sin sesión se redirige al login; si la
  base de datos no responde se muestra una pantalla de servicio no disponible.
- **No incluido**: recuperación de contraseña, verificación por correo,
  limitación de intentos, inicio de sesión con Google/Apple (la UI muestra las
  opciones como parte del diseño, pero no están conectadas).

### 4.2 Dashboard

- **Balance neto** sumando saldos iniciales y movimientos de cuentas activas,
  convertidos a la moneda por defecto.
- **Ingresos vs. gastos** de los últimos seis meses, con leyenda interactiva.
- **Promedio de gasto diario** del mes en curso y total gastado.
- **Neto mensual** comparado contra el mismo tramo del mes anterior (no contra el
  mes completo) y tasa de ahorro.
- **Runway de efectivo**: días de balance restantes al ritmo de gasto actual,
  con tope de 365 días.
- **Gasto proyectado** al cierre del mes por proyección lineal.
- **Distribución de fondos** por cuenta y **gasto por categoría** del año.
- Cada tarjeta tolera la falta de datos (sin gasto, sin ingresos, sin
  movimientos) y muestra un estado vacío o un valor neutro.

### 4.3 Cuentas bancarias

- Alta, edición y eliminación (borrado lógico) de cuentas.
- Campos: banco, nombre de cuenta, número de cuenta, correo asociado, tipo
  (ahorros / cheques / nómina), moneda y saldo inicial.
- Validación de número de cuenta duplicado.
- Tabla en escritorio y tarjetas expandibles en móvil.

### 4.4 Categorías

- Alta, edición y eliminación de categorías con nombre, icono y color.
- Existe una categoría predeterminada del sistema ("Miscellaneous / Others")
  que no se puede eliminar y actúa como respaldo al importar.
- Iconos y etiquetas traducidos; la tabla y las tarjetas muestran el color
  elegido.

### 4.5 Transacciones manuales

- Alta, edición, detalle y eliminación de ingresos y gastos.
- Campos: cuenta, tipo, monto, moneda, fecha, categoría, descripción y
  referencia bancaria opcional.
- Al guardar se calcula la tasa de cambio y se congela el equivalente en la
  moneda por defecto del usuario.
- Listado paginado con vista de tabla (escritorio) o tarjetas (móvil), filtros
  de la UI y acciones por fila.

### 4.6 Carga masiva e importaciones

- Subida de archivos **CSV, Excel (.xlsx/.xls) y PDF**.
- Detección automática de formato, banco y moneda; parsers específicos (por
  ejemplo, el estado de cuenta de Banco Atlántida) y un parser genérico de PDF.
- Normalización de fechas y montos, y asignación de ocurrencias para distinguir
  movimientos repetidos legítimos dentro del mismo archivo.
- **Detección de duplicados**:
  - exactos, por huella del movimiento (hash + ocurrencia, único por cuenta);
  - posibles, por cuenta y fecha, que se muestran para revisión.
- Advertencia si el mismo archivo (huella SHA-256) ya se importó en esa cuenta.
- **Sugerencias de categoría con IA** (Gemini) opcionales para las filas
  importadas; el usuario conserva la decisión final.
- **Historial de importaciones** con conteos (guardadas, omitidas, fallidas),
  estado y opción de **deshacer** un lote completo.

### 4.7 Monedas y conversión

- Monedas soportadas: **HNL** (lempira), **USD** (dólar) y **EUR** (euro).
- Moneda por defecto configurable por usuario.
- Tipos de cambio obtenidos de `open.er-api.com`, cacheados 12 horas en memoria.
- El histórico no se recalcula: cada transacción guarda tasa, moneda original y
  equivalente en la moneda por defecto vigente al registrarse.

### 4.8 Idiomas y formatos

- Idiomas: **inglés** (predeterminado) y **español latinoamericano**.
- El idioma se elige solo en Ajustes, se guarda en la cuenta y se aplica de
  inmediato; no hay prefijo de idioma en la URL.
- Los importes, porcentajes y fechas se formatean con las convenciones del
  idioma activo (`1,234.50` en inglés; `1234,50` / `12.345,50` en español).
- Fechas sin hora se interpretan en UTC para no correr el día.

### 4.9 Ajustes

- Formulario único con moneda predeterminada e idioma.
- Guardado conjunto, con validación en el servidor y confirmación visual.

## 5. Flujos principales

### Flujo diario

1. Iniciar sesión (o entrar a la demo).
2. Revisar el dashboard para ver balance, gasto y proyección.
3. Registrar una transacción manual o importar un estado de cuenta.
4. Consultar o editar movimientos desde el listado de transacciones.

### Flujo de importación

1. Transacciones → Nueva transacción → pestaña de carga masiva.
2. Seleccionar cuenta y archivo; la app detecta formato, banco y moneda.
3. Revisar la previsualización: filas, duplicados exactos/posibles y avisos.
4. (Opcional) Aplicar sugerencias de categoría de la IA.
5. Confirmar la carga y revisar el resumen.
6. Si algo salió mal, deshacer el lote desde el historial de importaciones.

## 6. Reglas de negocio relevantes

- **Aislamiento por usuario**: toda consulta y acción deriva el `userId` de la
  sesión; no se acepta un `userId` enviado por el cliente.
- **Doble moneda**: el monto original y el equivalente en la moneda por defecto
  se guardan juntos; el dashboard agrega usando el equivalente congelado.
- **Duplicados**: una fila importada no puede repetirse (misma cuenta + hash +
  ocurrencia). Las filas manuales no participan del índice único.
- **Borrado lógico**: cuentas y lotes de importación usan columnas `deletedAt` /
  `undoneAt`; las consultas que las ignoran pueden incluir registros históricos.
- **Categoría de respaldo**: si una importación no trae categoría válida, se usa
  la categoría predeterminada del sistema.
- **Datos de entrada**: los avisos y errores del parser se muestran como datos
  del archivo, no como copy de la interfaz.

## 7. Fuera de alcance actual

No implementado hoy (para no asumirlo al construir nuevas features):

- Presupuestos, metas de ahorro o suscripciones.
- Transacciones recurrentes o programadas.
- Sincronización automática con bancos por API.
- Múltiples usuarios por cuenta, invitaciones o roles.
- Exportación de reportes a PDF/Excel.
- Notificaciones, correo o push.
- Recuperación de contraseña, verificación de correo y limitación de intentos.
- Auditoría de cambios y soft-delete consistente en todas las consultas.

## 8. Stack

- **Next.js 16** (App Router, RSC, Server Actions), React 19, TypeScript.
- **MySQL + Drizzle ORM** con migraciones versionadas en `drizzle/`.
- **Tailwind CSS + shadcn/ui** (Radix) para la interfaz.
- **Recharts** para las gráficas.
- **next-intl 4** para i18n; `Intl` para formatos.
- **jose + bcryptjs** para sesión y contraseñas.
- **Zod** para validación; **sonner** para toasts.
- **pdfjs-dist, PapaParse, xlsx** para la importación de archivos.
- **Google GenAI (Gemini)** para sugerencias de categoría.
- **Vitest** (UI y servidor) y **Playwright** (e2e) para pruebas.

## 9. Estado del proyecto

- Funcionalidades descritas en la sección 4: implementadas y cubiertas por tests
  de UI, unitarios e integración.
- Internacionalización `en`/`es` completa: interfaz, Server Actions (claves de
  traducción), formatos de moneda/fecha y selector en Ajustes.
- Idioma por defecto: inglés; la preferencia se persiste por usuario.
- La rama de trabajo es `testBranch`; `dev` se usa para probar el deploy de
  desarrollo.
