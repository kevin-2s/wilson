const express = require('express');
const KSMC_cuotaController = require('../controllers/KSMC_cuotaController');
const { KSMC_verificarToken, KSMC_requerirRol } = require('../middleware/KSMC_authMiddleware');

const KSMC_router = express.Router();

KSMC_router.get('/KSMC-cuotas', KSMC_verificarToken, KSMC_cuotaController.KSMC_obtenerTodas);
KSMC_router.get('/KSMC-cuotas/prestamo/:KSMC_prestamoId', KSMC_verificarToken, KSMC_cuotaController.KSMC_obtenerPorPrestamo);
KSMC_router.get('/KSMC-cuotas/:KSMC_id', KSMC_verificarToken, KSMC_cuotaController.KSMC_obtenerPorId);
KSMC_router.get('/KSMC-cuotas/:KSMC_id/recibo', KSMC_verificarToken, KSMC_cuotaController.KSMC_obtenerRecibo);
KSMC_router.put('/KSMC-cuotas/:KSMC_id', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_cuotaController.KSMC_actualizar);
KSMC_router.post('/KSMC-cuotas/:KSMC_id/pagar', KSMC_verificarToken, KSMC_requerirRol('Administrador', 'Cobrador'), KSMC_cuotaController.KSMC_pagarCuota);

module.exports = KSMC_router;
