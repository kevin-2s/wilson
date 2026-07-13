# KSMC - Preguntas de Defensa del Proyecto

## Preguntas del Backend (30)

### 1. ¿Qué tecnología usas en el backend?
Node.js con Express.js y MySQL como base de datos.

### 2. ¿Cómo se conecta el backend a la base de datos?
Usa `mysql2/promise` con un connection pool configurado en `config/KSMC_db.js`. Las credenciales se cargan desde variables de entorno mediante `dotenv`.

### 3. ¿Qué es un connection pool y por qué lo usas?
Es un grupo de conexiones reutilizables a la base de datos. Se usa para evitar abrir y cerrar conexiones en cada consulta, mejorando el rendimiento. Está configurado con `connectionLimit: 10`.

### 4. ¿Cómo está estructurada la arquitectura del backend?
Sigue el patrón MVC (Model-View-Controller): rutas en `/routes`, lógica de negocio en `/controllers`, acceso a datos en `/models`, y configuración en `/config`.

### 5. ¿Cuántas tablas tiene la base de datos y cuáles son?
6 tablas principales: `personas`, `sociedades`, `movimientos`, `prestamos`, `cuotas`, `gastos`.

### 6. ¿Qué hace el endpoint POST /KSMC-prestamos?
Crea un nuevo préstamo calculando el valor futuro (`valor_prestado * (1 + interes / 100)`) y genera automáticamente todas las cuotas según el plazo y tipo de pago.

### 7. ¿Cómo se calcula el valor futuro de un préstamo?
Con la fórmula: `valorFuturo = valorPrestado * (1 + interes / 100)`. Es interés simple.

### 8. ¿Cómo se generan las cuotas automáticamente?
En `KSMC_cuotaModel.KSMC_generarCuotas()`, se hace un loop según la cantidad de cuotas. Cada cuota tiene un intervalo de días según el tipo: mensual=30, quincenal=15, semanal=7, diario=1.

### 9. ¿Qué validaciones tiene la creación de un préstamo?
Valida que los campos obligatorios existan (fecha_prestamo, interes, tiempo, valor_prestado, tipo, persona) y que el tipo sea uno válido: mensual, quincenal, semanal, diario.

### 10. ¿Qué es la máquina de estados del préstamo?
Define transiciones válidas entre estados: `activo` → `finalizado` o `en mora`; `en mora` → `activo` o `finalizado`; `finalizado` → ninguna transición. No se puede finalizar si hay cuotas sin pagar.

### 11. ¿Cómo se maneja el pago de una cuota?
En `KSMC_pagarCuota`: primero verifica que la cuota no esté ya pagada (409), luego crea un movimiento tipo `ingreso`, y finalmente actualiza la cuota a `pagada` con la fecha de recaudo y el ID del movimiento.

### 12. ¿Cómo se evitan pagos duplicados?
Antes de pagar, se verifica `if (KSMC_cuota.estado === 'pagada')` y se retorna un error 409 (Conflict). También se actualizan las vencidas automáticamente al listar.

### 13. ¿Qué pasa cuando una cuota vence y no se ha pagado?
Al llamar `GET /KSMC-cuotas`, se ejecuta `KSMC_actualizarVencidas()` que actualiza todas las cuotas con `estado = 'pendiente' AND fecha_pago < CURDATE()` a `vencida`.

### 14. ¿Cómo funciona el endpoint de recibo de pago?
`GET /KSMC-cuotas/:id/recibo` verifica que la cuota esté pagada, obtiene los datos de la cuota y del préstamo asociado, y retorna la información con la fecha de emisión para generar el recibo.

### 15. ¿Qué tipos de gastos maneja el sistema?
5 tipos: `operativo`, `administrativo`, `logistico`, `marketing`, `otro`. Se valida al crear un gasto.

### 16. ¿Qué pasa cuando se crea un gasto?
Se crea el registro en la tabla `gastos` y automáticamente se crea un movimiento tipo `egreso` en la tabla `movimientos` para mantener el flujo de caja.

### 17. ¿Cómo se eliminan las personas y gastos?
Con soft delete (eliminación lógica). En personas se cambia `estado` a `inactivo`, en gastos a `anulado`. No se borran físicamente de la base de datos.

### 18. ¿Qué middleware usa Express?
`cors()` para permitir peticiones desde el frontend, `express.json()` para parsear JSON, y `express.urlencoded({ extended: true })` para datos de formularios.

### 19. ¿En qué puerto corre el backend?
Puerto 3001, definido en `.env` o por defecto en `server.js` con `process.env.PORT || 3001`.

### 20. ¿Cómo manejas los errores en los controladores?
Todos los métodos están dentro de `try/catch`. Los errores se retornan con status 500 y un mensaje genérico. Las validaciones retornan 400 (Bad Request), 404 (Not Found), o 409 (Conflict).

### 21. ¿Qué consulta SQL usas para obtener préstamos con nombre del cliente?
Un JOIN entre `prestamos` y `personas`: `SELECT p.*, pe.nombres as nombre_persona FROM prestamos p JOIN personas pe ON p.persona = pe.id_persona`. También un LEFT JOIN para el fiador.

### 22. ¿Cómo funciona el endpoint de reportes resumen?
`GET /KSMC-reportes/resumen` llama a `KSMC_reporteModel.KSMC_resumenGeneral()` que calcula: total prestado, total recaudado, cartera pendiente, cartera vencida, y conteo de préstamos por estado.

### 23. ¿Qué es el flujo de caja y cómo se calcula?
Es la diferencia entre ingresos, egresos y gastos en un período. Se calcula con `balance = ingresos - egresos - gastos`, filtrando por rango de fechas.

### 24. ¿Por qué el endpoint de cambiar estado del préstamo es PUT y no PATCH?
Se usa PUT porque es una actualización específica de un solo campo (estado). Se creó un endpoint dedicado `/KSMC-prestamos/:id/estado` para evitar enviar todo el objeto préstamo solo para cambiar el estado.

### 25. ¿Cómo se busca una persona por nombre o identificación?
Con `LIKE` en SQL: `WHERE (nombres LIKE ? OR identificacion LIKE ?)` usando `%termino%` como patrón.

### 26. ¿Qué es una foreign key y dónde las usas?
Es una restricción que enlaza dos tablas. En `prestamos`: persona referencia a personas, fiador referencia a personas, movimiento referencia a movimientos. En `cuotas`: prestamo y movimiento. En `gastos`: movimiento.

### 27. ¿Qué tipo de datos usas para los valores monetarios?
`DECIMAL(15, 2)` en MySQL, que permite hasta 15 dígitos con 2 decimales, ideal para valores monetarios.

### 28. ¿Cómo se filtran los préstamos por estado?
Con `GET /KSMC-prestamos/estado/:estado` que llama a `KSMC_filtrarPorEstado`, validando primero que el estado sea uno de: activo, finalizado, en mora.

### 29. ¿Qué es el patrón repository/model que usas?
Los modelos encapsulan todas las consultas SQL. Los controladores no hacen queries directamente, llaman a los modelos. Esto separa la lógica de negocio del acceso a datos.

### 30. ¿Cómo se valida que no haya duplicados al crear una persona?
Antes de insertar, se consulta `KSMC_obtenerPorIdentificacion()`. Si ya existe, se retorna un error 409 (Conflict) con el mensaje "Ya existe una persona con esa identificacion".

---

## Preguntas del Frontend (30)

### 1. ¿Qué framework usas en el frontend?
React con Vite como bundler de desarrollo.

### 2. ¿Por qué usas Vite y no Create React App?
Vite es más rápido en desarrollo porque usa ES modules nativos del navegador en lugar de bundlear todo. El hot reload es instantáneo.

### 3. ¿Cómo está estructurado el frontend?
Usa Atomic Design: atoms (botones, inputs), molecules, organisms, templates (PageLayout), y pages (PersonasPage, PrestamosPage, etc.). Todo consolidado en `App.jsx`.

### 4. ¿Cómo se comunica el frontend con el backend?
Usa `fetch()` nativo de JavaScript. Tiene 4 funciones helper: `KSMC_get`, `KSMC_post`, `KSMC_put`, `KSMC_del` que construyen la URL con el prefijo `/api`.

### 5. ¿Qué es el proxy de Vite y para qué sirve?
En `vite.config.js` se configura `proxy: { '/api': 'http://localhost:3001' }`. Esto hace que las peticiones a `/api` se redirijan al backend, evitando problemas de CORS en desarrollo.

### 6. ¿Cómo manejas el estado en React?
Con `useState` para estado local de cada componente y `useEffect` para efectos secundarios como cargar datos al montar el componente.

### 7. ¿Qué es `useCallback` y dónde lo usas?
Es un hook que memoiza funciones. Se usa en `PersonasPage` para `KSMC_load`, y se pasa como dependencia de `useEffect` para evitar re-renders innecesarios.

### 8. ¿Cómo funciona el sistema de navegación?
Es una SPA (Single Page Application) con estado `KSMC_modulo` que cambia entre los 7 módulos: personas, prestamos, cuotas, pagos, movimientos, gastos, reportes. Un switch renderiza el componente correspondiente.

### 9. ¿Por qué todo está en un solo archivo App.jsx?
Se consolidó para evitar problemas de imports rotos que causaban pantalla blanca. Todos los componentes y funciones API están en un solo archivo para garantizar que funcione.

### 10. ¿Cómo se filtran los préstamos por nombre de cliente?
Con un estado `KSMC_busqueda` y se filtra el array: `KSMC_data.filter(p => p.nombre_persona.toLowerCase().includes(KSMC_busqueda.toLowerCase()))`.

### 11. ¿Qué es el Sidebar y cómo funciona?
Es un componente de navegación lateral que muestra los 7 módulos. Al hacer clic, cambia el estado `KSMC_modulo` del padre mediante la función `KSMC_alCambiar`.

### 12. ¿Cómo se muestran los mensajes de éxito y error?
Con un estado `KSMC_msg` que tiene `{ tipo: 'exito'|'error', texto: '...' }`. Se renderiza un div con clase condicional `KSMC_PersonasPage__mensaje--${tipo}`. Se limpia automáticamente a los 3 segundos con `setTimeout`.

### 13. ¿Cómo funciona la creación de un préstamo en el frontend?
El formulario calcula en tiempo real el valor futuro y valor de cuota con `KSMC_vf()` y `KSMC_vc()`. Al enviar, valida montos positivos, interés entre 0-100%, y plazo mayor a 0 antes de hacer el POST.

### 14. ¿Cómo se edita una persona?
El botón "Editar" carga los datos de la persona en el formulario con `KSMC_edit(persona)`, establece `KSMC_editId`, y cambia el modo del formulario. Al guardar usa `PUT` en lugar de `POST`.

### 15. ¿Qué es CSS nativo y por qué no usas Tailwind o Bootstrap?
CSS nativo significa escribir estilos a mano sin frameworks. Se usa por requisito del proyecto para demostrar conocimiento de CSS puro. Usa variables CSS para colores y consistencia.

### 16. ¿Qué son las variables CSS y dónde las defines?
Se definen en `:root` de `globals.css`. Ejemplo: `--KSMC_color-primario`, `--KSMC_radio-borde`, `--KSMC_sombra`. Permiten consistencia de diseño en todo el proyecto.

### 17. ¿Cómo funciona el recibo de pago?
Después de pagar una cuota, se obtienen los datos del recibo con `GET /KSMC-cuotas/:id/recibo` y se muestra un modal con la información. Tiene un botón "Imprimir" que usa `window.print()`.

### 18. ¿Cómo funciona `@media print`?
Es una regla CSS que se aplica solo al imprimir. Oculta todo el body excepto el recibo: `body * { visibility: hidden }` y `#KSMC_Recibo * { visibility: visible }`. También oculta los botones.

### 19. ¿Qué son las tablas responsivas?
Las tablas están dentro de un contenedor con `overflow-x: auto` para que hagan scroll horizontal en pantallas pequeñas sin romper el layout.

### 20. ¿Cómo se muestran los badges de estado con colores?
Con clases condicionales como `KSMC_PrestamosTable__estado--activo` que aplican diferentes colores de fondo y texto según el estado usando clases BEM.

### 21. ¿Qué es la metodología BEM en CSS?
Block-Element-Modifier. Ejemplo: `KSMC_Button` (bloque), `KSMC_Button--primario` (modificador), `KSMC_PrestamosForm__fila` (elemento). Facilita mantener CSS organizado y predecible.

### 22. ¿Cómo funciona la página de reportes?
Carga 3 datos en paralelo con `Promise.all`: resumen general, flujo de caja (con fechas), y créditos en mora. Tiene filtros de fecha que al consultar recargan los datos.

### 23. ¿Qué es `Promise.all` y por qué lo usas?
Ejecuta múltiples promesas en paralelo y espera a que todas se resuelvan. Se usa para cargar datos de múltiples endpoints simultáneamente, más rápido que hacerlos uno tras otro.

### 24. ¿Cómo se calcula el balance en Movimientos?
`ingresos - egresos` filtrando los movimientos por tipo. Se muestra en 3 cards: Ingresos, Egresos, y Balance.

### 25. ¿Qué validaciones de formulario tiene el frontend?
- Personas: campos obligatorios (identificacion, nombres, telefono, rol)
- Préstamos: monto > 0, interés 0-100%, plazo > 0
- Movimientos: valor > 0
- Gastos: detalle no vacío, valor > 0

### 26. ¿Cómo se maneja la carga de datos (loading)?
Cada página tiene un estado `KSMC_loading` que muestra un mensaje "Cargando..." mientras se hace el fetch. Se pone en `false` en el `finally` del try/catch.

### 27. ¿Qué es un componente controlado en React?
Un input cuyo valor está controlado por el estado de React mediante `value={KSMC_form.campo}` y `onChange`. El estado es la única fuente de verdad, no el DOM.

### 28. ¿Cómo funciona el historial de pagos?
Es una segunda tabla en PagosPage que muestra solo las cuotas con `estado === 'pagada'`. Cada fila tiene un botón "Ver Recibo" que abre el modal del recibo.

### 29. ¿Qué son los tipos de gasto en el frontend?
Un `<select>` con 5 opciones: Operativo, Administrativo, Logístico, Marketing, Otro. Cada tipo tiene un badge de color diferente en la tabla (azul, morado, naranja, rosa, gris).

### 30. ¿Cómo se maneja la confirmación de acciones destructivas?
Con `window.confirm('Mensaje')` antes de eliminar personas, gastos, o pagar cuotas. Retorna `true` si el usuario acepta, `false` si cancela, y se retorna sin ejecutar la acción.
