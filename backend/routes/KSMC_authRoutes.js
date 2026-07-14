const express = require('express');
const KSMC_authController = require('../controllers/KSMC_authController');
const { KSMC_verificarToken } = require('../middleware/KSMC_authMiddleware');

const KSMC_router = express.Router();

KSMC_router.post('/KSMC-auth/login', KSMC_authController.KSMC_login);
KSMC_router.get('/KSMC-auth/yo', KSMC_verificarToken, KSMC_authController.KSMC_yo);

module.exports = KSMC_router;
