const express = require('express');
const KSMC_personaController = require('../controllers/KSMC_personaController');

const KSMC_router = express.Router();

KSMC_router.get('/KSMC-personas', KSMC_personaController.KSMC_obtenerTodas);

KSMC_router.get('/KSMC-personas/buscar', KSMC_personaController.KSMC_buscar);

KSMC_router.get('/KSMC-personas/rol/:KSMC_rol', KSMC_personaController.KSMC_filtrarPorRol);

KSMC_router.get('/KSMC-personas/:KSMC_id', KSMC_personaController.KSMC_obtenerPorId);

KSMC_router.post('/KSMC-personas', KSMC_personaController.KSMC_crear);

KSMC_router.put('/KSMC-personas/:KSMC_id', KSMC_personaController.KSMC_actualizar);

KSMC_router.delete('/KSMC-personas/:KSMC_id', KSMC_personaController.KSMC_eliminar);

module.exports = KSMC_router;
