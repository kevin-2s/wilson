const express = require('express');
const KSMC_reporteController = require('../controllers/KSMC_reporteController');

const KSMC_router = express.Router();

KSMC_router.get('/KSMC-reportes/resumen', KSMC_reporteController.KSMC_resumenGeneral);
KSMC_router.get('/KSMC-reportes/flujo-caja', KSMC_reporteController.KSMC_flujoDeCaja);
KSMC_router.get('/KSMC-reportes/mora', KSMC_reporteController.KSMC_creditosEnMora);
KSMC_router.get('/KSMC-reportes/total-prestado', KSMC_reporteController.KSMC_totalPrestado);
KSMC_router.get('/KSMC-reportes/total-recaudado', KSMC_reporteController.KSMC_totalRecaudado);
KSMC_router.get('/KSMC-reportes/cartera-pendiente', KSMC_reporteController.KSMC_carteraPendiente);
KSMC_router.get('/KSMC-reportes/pdf', KSMC_reporteController.KSMC_descargarPDF);
KSMC_router.get('/KSMC-reportes/dashboard', KSMC_reporteController.KSMC_obtenerDashboard);

module.exports = KSMC_router;
