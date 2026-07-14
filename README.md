# KSMC - Sistema de Gestión de Créditos

Sistema web para la gestión de préstamos, cobranzas, gastos y reportes. Está dividido en dos partes: backend (API) y frontend (interfaz web).

---

## Requisitos previos

Antes de instalar el proyecto en otro computador, asegúrate de tener instalado:

1. **Node.js** (versión 18 o superior)
   - Descargar desde: https://nodejs.org/
   - Verificar instalación: `node -v` y `npm -v`

2. **MySQL** (versión 8.0 o superior)
   - Descargar desde: https://dev.mysql.com/downloads/mysql/
   - Durante la instalación, guarda bien la contraseña del usuario `root`.
   - Verificar instalación: `mysql --version`

3. **Git** (opcional, para clonar el proyecto)
   - Descargar desde: https://git-scm.com/

---

## Paso 1: Clonar o copiar el proyecto

Si tienes el proyecto en un repositorio Git:
```bash
git clone <url-del-repositorio>
cd wilson
```

Si tienes el proyecto copiado manualmente:
- Copia toda la carpeta `wilson` al nuevo computador.

---

## Paso 2: Configurar la base de datos MySQL

1. Abre MySQL Workbench o la consola de MySQL y ejecuta los siguientes comandos para crear la base de datos y las tablas:

```sql
CREATE DATABASE IF NOT EXISTS ksmc_creditos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ksmc_creditos;

CREATE TABLE IF NOT EXISTS personas (
  id_persona INT AUTO_INCREMENT PRIMARY KEY,
  identificacion VARCHAR(50) NOT NULL UNIQUE,
  nombres VARCHAR(255) NOT NULL,
  direccion TEXT,
  telefono VARCHAR(50),
  calificacion VARCHAR(50),
  rol ENUM('Administrador', 'Cobrador', 'Cliente') NOT NULL DEFAULT 'Cliente',
  observacion TEXT,
  token VARCHAR(255),
  password VARCHAR(255),
  estado ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS prestamos (
  id_prestamo INT AUTO_INCREMENT PRIMARY KEY,
  persona INT NOT NULL,
  fiador INT,
  valor_prestado DECIMAL(10,2) NOT NULL,
  valor_futuro DECIMAL(10,2) NOT NULL,
  interes DECIMAL(5,2) NOT NULL,
  tiempo INT NOT NULL,
  estado ENUM('activo', 'finalizado', 'en mora') NOT NULL DEFAULT 'activo',
  fecha_prestamo DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (persona) REFERENCES personas(id_persona),
  FOREIGN KEY (fiador) REFERENCES personas(id_persona)
);

CREATE TABLE IF NOT EXISTS cuotas (
  id_cuota INT AUTO_INCREMENT PRIMARY KEY,
  prestamo INT NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  nro_cuota INT NOT NULL,
  fecha_vencimiento DATE NOT NULL,
  fecha_recaudo DATE,
  estado ENUM('pendiente', 'pagada', 'vencida') NOT NULL DEFAULT 'pendiente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (prestamo) REFERENCES prestamos(id_prestamo)
);

CREATE TABLE IF NOT EXISTS gastos (
  id_gasto INT AUTO_INCREMENT PRIMARY KEY,
  tipo ENUM('fijo', 'variable') NOT NULL DEFAULT 'variable',
  detalle VARCHAR(255) NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  fecha DATE NOT NULL,
  estado ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS movimientos (
  id_movimiento INT AUTO_INCREMENT PRIMARY KEY,
  tipo ENUM('ingreso', 'egreso') NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  detalle VARCHAR(255),
  fecha DATE NOT NULL,
  estado ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

2. Verifica que la base de datos `ksmc_creditos` se haya creado correctamente.

---

## Paso 3: Configurar el backend

1. Entra a la carpeta del backend:
```bash
cd wilson/backend
```

2. Instala las dependencias:
```bash
npm install
```

3. Abre el archivo `.env` ubicado en `wilson/backend/.env` y verifica/ajusta estas variables:

```env
DB_HOST=localhost
DB_USER=root
DB_PASS=tu_password_de_mysql
DB_NAME=ksmc_creditos
PORT=3001

JWT_SECRET=ksmc_clave_secreta_super_segura_2024
JWT_EXPIRES=8h
```

> **Importante:** Cambia `DB_PASS` por la contraseña que usaste al instalar MySQL.

4. Crea el usuario administrador ejecutando el seed:
```bash
node scripts/KSMC_seed.js
```

Si el seed falla porque el usuario ya existe, puedes activarlo con:
```bash
node scripts/KSMC_activarAdmin.js
```

> Esto crea/activa el usuario administrador con:
> - Identificación: `1000000000`
> - Contraseña: `admin123`

5. Levanta el backend:
```bash
npm run dev
```

Deberías ver un mensaje como `Servidor corriendo en puerto 3001`.

---

## Paso 4: Configurar el frontend

1. Abre una **nueva terminal** y entra a la carpeta del frontend:
```bash
cd wilson/frontend
```

2. Instala las dependencias:
```bash
npm install
```

3. Levanta el frontend:
```bash
npm run dev
```

Deberías ver un mensaje como `Local: http://localhost:5173/`.

---

## Paso 5: Acceder a la aplicación

1. Abre el navegador en `http://localhost:5173/`
2. Inicia sesión con las credenciales del administrador:
   - **Identificación:** `1000000000`
   - **Contraseña:** `admin123`

---

## Solución de problemas comunes

### No puedo ejecutar el seed
- Verifica que MySQL esté corriendo.
- Verifica que el archivo `.env` tenga la contraseña correcta de MySQL.
- Ejecuta el seed desde la carpeta `backend`:
  ```bash
  cd wilson/backend
  node scripts/KSMC_seed.js
  ```

### El backend no arranca
- Verifica que el puerto 3001 no esté ocupado.
- Verifica que MySQL esté corriendo.
- Revisa que el archivo `.env` tenga los valores correctos.

### El frontend no se conecta al backend
- Verifica que el backend esté corriendo en `http://localhost:3001`.
- Revisa la variable `VITE_API_URL` en el archivo de configuración del frontend si existe.

### Credenciales incorrectas
- Verifica que el usuario administrador esté activo:
  ```bash
  node scripts/KSMC_verificarEstado.js
  ```
- Si está inactivo, actívalo:
  ```bash
  node scripts/KSMC_activarAdmin.js
  ```

---

## Estructura del proyecto

```
wilson/
├── backend/
│   ├── config/
│   │   └── KSMC_db.js
│   ├── controllers/
│   │   ├── KSMC_authController.js
│   │   ├── KSMC_personaController.js
│   │   ├── KSMC_prestamoController.js
│   │   ├── KSMC_cuotaController.js
│   │   ├── KSMC_gastoController.js
│   │   └── KSMC_reporteController.js
│   ├── middleware/
│   │   └── KSMC_authMiddleware.js
│   ├── models/
│   │   ├── KSMC_personaModel.js
│   │   ├── KSMC_prestamoModel.js
│   │   ├── KSMC_cuotaModel.js
│   │   ├── KSMC_gastoModel.js
│   │   └── KSMC_reporteModel.js
│   ├── routes/
│   │   ├── KSMC_authRoutes.js
│   │   ├── KSMC_personaRoutes.js
│   │   ├── KSMC_prestamoRoutes.js
│   │   ├── KSMC_cuotaRoutes.js
│   │   ├── KSMC_gastoRoutes.js
│   │   └── KSMC_reporteRoutes.js
│   ├── scripts/
│   │   ├── KSMC_seed.js
│   │   ├── KSMC_activarAdmin.js
│   │   └── KSMC_verificarEstado.js
│   ├── .env
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## Notas importantes

- El proyecto usa **MySQL** como base de datos. Asegúrate de tener el servicio MySQL corriendo antes de levantar el backend.
- El usuario administrador inicial es `1000000000` con contraseña `admin123`.
- El backend corre en el puerto `3001` por defecto.
- El frontend corre en el puerto `5173` por defecto.
- No subas el archivo `.env` a repositorios públicos.

---

## Contacto

Si tienes problemas con la instalación, contacta al desarrollador.
