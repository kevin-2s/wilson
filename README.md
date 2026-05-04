# KSMC - Sistema de Gestion de Creditos

## Estructura del Proyecto

```
wilson/
├── backend/              → API REST con Express + MySQL
│   ├── config/          → Configuracion de base de datos
│   ├── controllers/     → Controladores con logica de negocio
│   ├── models/          → Modelos con consultas SQL
│   ├── routes/          → Rutas de la API
│   ├── database/        → Scripts SQL
│   └── server.js        → Entry point
│
└── frontend/            → React con Vite + Atomic Design
    └── src/
        ├── components/
        │   ├── atoms/       → Componentes basicos
        │   ├── molecules/   → Componentes compuestos
        │   ├── organisms/   → Componentes complejos
        │   ├── templates/   → Layouts de paginas
        │   └── pages/       → Vistas completas
        ├── services/        → Llamadas a la API
        ├── hooks/           → Custom hooks
        ├── context/         → Estado global
        └── styles/          → CSS global
```

## Requisitos

- Node.js >= 18
- MySQL >= 8.0

## Configuracion de Base de Datos

1. Crear la base de datos en MySQL:

```bash
mysql -u root -p < backend/database/KSMC_schema.sql
```

2. O ejecutar manualmente el script `KSMC_schema.sql` en tu cliente MySQL.

## Instalar dependencias

### Backend

```bash
cd backend
npm install
```

### Frontend

```bash
cd frontend
npm install
```

## Ejecutar

### Backend

```bash
cd backend
npm run dev
```

El servidor se ejecutara en `http://localhost:3001`

### Frontend

```bash
cd frontend
npm run dev
```

La aplicacion se ejecutara en `http://localhost:5173`

## Variables de Entorno

Editar `backend/.env`:

```
DB_HOST=localhost
DB_USER=root
DB_PASS=tu_password
DB_NAME=ksmc_creditos
PORT=3001
```

## Modulos Completados

| Modulo | Backend | Frontend | Estado |
|--------|---------|----------|--------|
| 1. Gestion de Personas | ✅ | ✅ | Completo |
| 2. Gestion de Prestamos | ✅ | ✅ | Completo |
| 3. Gestion de Cuotas | ✅ | ✅ | Completo |
| 4. Registro de Pagos | ✅ | ✅ | Completo |
| 5. Gestion de Movimientos | ✅ | ✅ | Completo |
| 6. Gestion de Gastos | ✅ | ✅ | Completo |
| 7. Reportes | ✅ | ✅ | Completo |

**Todos los modulos estan completos.** No faltan modulos.

## API Endpoints

### Personas

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | /api/KSMC-personas | Listar todas |
| GET | /api/KSMC-personas/buscar | Buscar por termino |
| GET | /api/KSMC-personas/rol/:rol | Filtrar por rol |
| GET | /api/KSMC-personas/:id | Obtener por ID |
| POST | /api/KSMC-personas | Crear persona |
| PUT | /api/KSMC-personas/:id | Actualizar persona |
| DELETE | /api/KSMC-personas/:id | Eliminar persona |

### Prestamos

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | /api/KSMC-prestamos | Listar todos |
| GET | /api/KSMC-prestamos/persona/:id | Filtrar por persona |
| GET | /api/KSMC-prestamos/estado/:estado | Filtrar por estado |
| GET | /api/KSMC-prestamos/:id | Obtener por ID |
| POST | /api/KSMC-prestamos | Crear prestamo (genera cuotas automaticamente) |
| PUT | /api/KSMC-prestamos/:id | Actualizar prestamo |

### Cuotas

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | /api/KSMC-cuotas | Listar todas |
| GET | /api/KSMC-cuotas/prestamo/:id | Por prestamo |
| GET | /api/KSMC-cuotas/:id | Obtener por ID |
| PUT | /api/KSMC-cuotas/:id | Actualizar cuota |
| POST | /api/KSMC-cuotas/:id/pagar | Pagar cuota |

### Movimientos

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | /api/KSMC-movimientos | Listar todos |
| GET | /api/KSMC-movimientos/tipo/:tipo | Filtrar por tipo |
| GET | /api/KSMC-movimientos/fecha | Filtrar por fecha |
| GET | /api/KSMC-movimientos/:id | Obtener por ID |
| POST | /api/KSMC-movimientos | Crear movimiento |

### Gastos

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | /api/KSMC-gastos | Listar todos |
| GET | /api/KSMC-gastos/fecha | Filtrar por fecha |
| GET | /api/KSMC-gastos/:id | Obtener por ID |
| POST | /api/KSMC-gastos | Crear gasto |
| PUT | /api/KSMC-gastos/:id | Actualizar gasto |
| DELETE | /api/KSMC-gastos/:id | Eliminar gasto |

### Reportes

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | /api/KSMC-reportes/resumen | Resumen general |
| GET | /api/KSMC-reportes/flujo-caja | Flujo de caja por fecha |
| GET | /api/KSMC-reportes/mora | Creditos en mora |
| GET | /api/KSMC-reportes/total-prestado | Total prestado |
| GET | /api/KSMC-reportes/total-recaudado | Total recaudado |
| GET | /api/KSMC-reportes/cartera-pendiente | Cartera pendiente |

## Convencion de Nombres

Todas las variables, funciones, rutas, controladores y modelos usan el prefijo **KSMC**.
