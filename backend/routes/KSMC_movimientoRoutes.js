const express = require('express');
const KSMC_movimientoController = require('../controllers/KSMC_movimientoController');
const { KSMC_verificarToken, KSMC_requerirRol } = require('../middleware/KSMC_authMiddleware');

const KSMC_router = express.Router();

KSMC_router.get('/KSMC-movimientos', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_movimientoController.KSMC_obtenerTodos);
KSMC_router.get('/KSMC-movimientos/tipo/:KSMC_tipo', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_movimientoController.KSMC_filtrarPorTipo);
KSMC_router.get('/KSMC-movimientos/fecha', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_movimientoController.KSMC_filtrarPorFecha);
KSMC_router.get('/KSMC-movimientos/:KSMC_id', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_movimientoController.KSMC_obtenerPorId);
KSMC_router.post('/KSMC-movimientos', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_movimientoController.KSMC_crear);

module.exports = KSMC_router;
