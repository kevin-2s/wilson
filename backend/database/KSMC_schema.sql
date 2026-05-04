CREATE DATABASE IF NOT EXISTS ksmc_creditos;
USE ksmc_creditos;

CREATE TABLE IF NOT EXISTS personas (
    id_persona INT AUTO_INCREMENT PRIMARY KEY,
    identificacion VARCHAR(20) NOT NULL UNIQUE,
    nombres VARCHAR(100) NOT NULL,
    direccion VARCHAR(200),
    telefono VARCHAR(20) NOT NULL,
    calificacion VARCHAR(50),
    rol ENUM('Administrador', 'Cliente', 'Cobrador') NOT NULL,
    observacion TEXT,   
    token VARCHAR(255),
    password VARCHAR(255),
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sociedades (
    id_sociedad INT AUTO_INCREMENT PRIMARY KEY,
    sociedad VARCHAR(100) NOT NULL,
    caja VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS movimientos (
    id_movimiento INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATETIME NOT NULL,
    sociedad INT,
    valor DECIMAL(15, 2) NOT NULL,
    caja VARCHAR(100),
    tipo ENUM('ingreso', 'egreso') NOT NULL,
    estado ENUM('activo', 'anulado') DEFAULT 'activo',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sociedad) REFERENCES sociedades(id_sociedad)
);

CREATE TABLE IF NOT EXISTS prestamos (
    id_prestamo INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATETIME NOT NULL,
    fecha_prestamo DATE NOT NULL,
    interes DECIMAL(10, 2) NOT NULL,
    tiempo INT NOT NULL COMMENT 'Plazo en meses',
    valor_prestado DECIMAL(15, 2) NOT NULL,
    valor_futuro DECIMAL(15, 2) NOT NULL,
    tipo ENUM('mensual', 'quincenal', 'semanal', 'diario') NOT NULL,
    persona INT NOT NULL,
    movimiento INT,
    fiador INT,
    estado ENUM('activo', 'finalizado', 'en mora') DEFAULT 'activo',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (persona) REFERENCES personas(id_persona),
    FOREIGN KEY (movimiento) REFERENCES movimientos(id_movimiento),
    FOREIGN KEY (fiador) REFERENCES personas(id_persona)
);

CREATE TABLE IF NOT EXISTS cuotas (
    id_cuota INT AUTO_INCREMENT PRIMARY KEY,
    fecha_pago DATE NOT NULL,
    fecha_recaudo DATETIME,
    nro_cuota INT NOT NULL,
    valor DECIMAL(15, 2) NOT NULL,
    tipo ENUM('mensual', 'quincenal', 'semanal', 'diario') NOT NULL,
    prestamo INT NOT NULL,
    estado ENUM('pendiente', 'pagada', 'vencida') DEFAULT 'pendiente',
    movimiento INT,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (prestamo) REFERENCES prestamos(id_prestamo),
    FOREIGN KEY (movimiento) REFERENCES movimientos(id_movimiento)
);

CREATE TABLE IF NOT EXISTS gastos (
    id_gasto INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE NOT NULL,
    detalle VARCHAR(200) NOT NULL,
    valor DECIMAL(15, 2) NOT NULL,
    movimiento INT,
    estado ENUM('activo', 'anulado') DEFAULT 'activo',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (movimiento) REFERENCES movimientos(id_movimiento)
);
