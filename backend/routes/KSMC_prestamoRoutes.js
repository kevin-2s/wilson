const express = require('express');
const KSMC_prestamoController = require('../controllers/KSMC_prestamoController');
const { KSMC_verificarToken, KSMC_requerirRol } = require('../middleware/KSMC_authMiddleware');

const KSMC_router = express.Router();

KSMC_router.get('/KSMC-prestamos', KSMC_verificarToken, KSMC_prestamoController.KSMC_obtenerTodos);
KSMC_router.get('/KSMC-prestamos/persona/:KSMC_personaId', KSMC_verificarToken, KSMC_prestamoController.KSMC_filtrarPorPersona);
KSMC_router.get('/KSMC-prestamos/estado/:KSMC_estado', KSMC_verificarToken, KSMC_prestamoController.KSMC_filtrarPorEstado);
KSMC_router.get('/KSMC-prestamos/:KSMC_id', KSMC_verificarToken, KSMC_prestamoController.KSMC_obtenerPorId);
KSMC_router.post('/KSMC-prestamos', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_prestamoController.KSMC_crear);
KSMC_router.put('/KSMC-prestamos/:KSMC_id', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_prestamoController.KSMC_actualizar);
KSMC_router.put('/KSMC-prestamos/:KSMC_id/estado', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_prestamoController.KSMC_cambiarEstado);

module.exports = KSMC_router;
