const express = require('express');
const KSMC_personaController = require('../controllers/KSMC_personaController');
const { KSMC_verificarToken, KSMC_requerirRol } = require('../middleware/KSMC_authMiddleware');

const KSMC_router = express.Router();

function KSMC_soloAdminOSuUsuario(KSMC_req, KSMC_res, KSMC_next) {
  if (KSMC_req.KSMC_usuario.rol === 'Administrador') return KSMC_next();
  if (parseInt(KSMC_req.params.KSMC_id) === KSMC_req.KSMC_usuario.id_persona) return KSMC_next();
  return KSMC_res.status(403).json({ KSMC_error: 'No tiene permiso para ver este registro.' });
}

KSMC_router.get('/KSMC-personas', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_personaController.KSMC_obtenerTodas);
KSMC_router.get('/KSMC-personas/buscar', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_personaController.KSMC_buscar);
KSMC_router.get('/KSMC-personas/rol/:KSMC_rol', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_personaController.KSMC_filtrarPorRol);
KSMC_router.get('/KSMC-personas/:KSMC_id', KSMC_verificarToken, KSMC_soloAdminOSuUsuario, KSMC_personaController.KSMC_obtenerPorId);
KSMC_router.post('/KSMC-personas', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_personaController.KSMC_crear);
KSMC_router.put('/KSMC-personas/:KSMC_id', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_personaController.KSMC_actualizar);
KSMC_router.delete('/KSMC-personas/:KSMC_id', KSMC_verificarToken, KSMC_requerirRol('Administrador'), KSMC_personaController.KSMC_eliminar);

module.exports = KSMC_router;
