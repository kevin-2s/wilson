USE ksmc_creditos;

ALTER TABLE gastos 
ADD COLUMN tipo VARCHAR(50) NOT NULL DEFAULT 'operativo' 
AFTER detalle;
