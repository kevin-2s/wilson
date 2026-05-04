const KSMC_reporteModel = require('../models/KSMC_reporteModel');

const KSMC_reporteController = {
  async KSMC_resumenGeneral(KSMC_req, KSMC_res) {
    try {
      const KSMC_resumen = await KSMC_reporteModel.KSMC_resumenGeneral();
      KSMC_res.status(200).json(KSMC_resumen);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener resumen:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener el resumen general' });
    }
  },

  async KSMC_flujoDeCaja(KSMC_req, KSMC_res) {
    try {
      const { KSMC_fechaInicio, KSMC_fechaFin } = KSMC_req.query;

      if (!KSMC_fechaInicio || !KSMC_fechaFin) {
        return KSMC_res.status(400).json({
          KSMC_error: 'Los parametros fechaInicio y fechaFin son obligatorios'
        });
      }

      const KSMC_flujo = await KSMC_reporteModel.KSMC_flujoDeCaja(KSMC_fechaInicio, KSMC_fechaFin);
      KSMC_res.status(200).json(KSMC_flujo);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener flujo de caja:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener el flujo de caja' });
    }
  },

  async KSMC_creditosEnMora(KSMC_req, KSMC_res) {
    try {
      const KSMC_creditos = await KSMC_reporteModel.KSMC_creditosEnMora();
      KSMC_res.status(200).json(KSMC_creditos);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener creditos en mora:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener creditos en mora' });
    }
  },

  async KSMC_totalPrestado(KSMC_req, KSMC_res) {
    try {
      const KSMC_total = await KSMC_reporteModel.KSMC_totalPrestado();
      KSMC_res.status(200).json({ KSMC_totalPrestado: KSMC_total });
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener total prestado:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener total prestado' });
    }
  },

  async KSMC_totalRecaudado(KSMC_req, KSMC_res) {
    try {
      const KSMC_total = await KSMC_reporteModel.KSMC_totalRecaudado();
      KSMC_res.status(200).json({ KSMC_totalRecaudado: KSMC_total });
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener total recaudado:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener total recaudado' });
    }
  },

  async KSMC_carteraPendiente(KSMC_req, KSMC_res) {
    try {
      const KSMC_total = await KSMC_reporteModel.KSMC_carteraPendiente();
      KSMC_res.status(200).json({ KSMC_carteraPendiente: KSMC_total });
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener cartera pendiente:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener cartera pendiente' });
    }
  }
};

module.exports = KSMC_reporteController;
