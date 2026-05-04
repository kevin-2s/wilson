const express = require('express');
const KSMC_gastoController = require('../controllers/KSMC_gastoController');

const KSMC_router = express.Router();

KSMC_router.get('/KSMC-gastos', KSMC_gastoController.KSMC_obtenerTodos);
KSMC_router.get('/KSMC-gastos/fecha', KSMC_gastoController.KSMC_filtrarPorFecha);
KSMC_router.get('/KSMC-gastos/:KSMC_id', KSMC_gastoController.KSMC_obtenerPorId);
KSMC_router.post('/KSMC-gastos', KSMC_gastoController.KSMC_crear);
KSMC_router.put('/KSMC-gastos/:KSMC_id', KSMC_gastoController.KSMC_actualizar);
KSMC_router.delete('/KSMC-gastos/:KSMC_id', KSMC_gastoController.KSMC_eliminar);

module.exports = KSMC_router;
