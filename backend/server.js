const express = require('express');
const cors = require('cors');
require('dotenv').config();

const KSMC_personaRoutes = require('./routes/KSMC_personaRoutes');
const KSMC_prestamoRoutes = require('./routes/KSMC_prestamoRoutes');
const KSMC_cuotaRoutes = require('./routes/KSMC_cuotaRoutes');
const KSMC_movimientoRoutes = require('./routes/KSMC_movimientoRoutes');
const KSMC_gastoRoutes = require('./routes/KSMC_gastoRoutes');
const KSMC_reporteRoutes = require('./routes/KSMC_reporteRoutes');
const KSMC_authRoutes = require('./routes/KSMC_authRoutes');

const KSMC_app = express();
const KSMC_port = process.env.PORT || 3001;

KSMC_app.use(cors());
KSMC_app.use(express.json());
KSMC_app.use(express.urlencoded({ extended: true }));

KSMC_app.use('/api', KSMC_personaRoutes);
KSMC_app.use('/api', KSMC_prestamoRoutes);
KSMC_app.use('/api', KSMC_cuotaRoutes);
KSMC_app.use('/api', KSMC_movimientoRoutes);
KSMC_app.use('/api', KSMC_gastoRoutes);
KSMC_app.use('/api', KSMC_reporteRoutes);
KSMC_app.use('/api', KSMC_authRoutes);

KSMC_app.get('/', (KSMC_req, KSMC_res) => {
  KSMC_res.json({
    KSMC_mensaje: 'API de Gestion de Creditos - KSMC',
    KSMC_version: '1.0.0',
    KSMC_estado: 'Activo'
  });
});

KSMC_app.listen(KSMC_port, () => {
  console.log(`KSMC_servidor corriendo en el puerto ${KSMC_port}`);
});

module.exports = KSMC_app;
