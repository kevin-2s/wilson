import { useState, useEffect, useCallback } from 'react';
import KSMC_personaService from '../services/KSMC_personaService';

function KSMC_usePersonas() {
  const [KSMC_personas, KSMC_setPersonas] = useState([]);
  const [KSMC_cargando, KSMC_setCargando] = useState(false);
  const [KSMC_error, KSMC_setError] = useState(null);

  const KSMC_cargarPersonas = useCallback(async () => {
    try {
      KSMC_setCargando(true);
      KSMC_setError(null);
      const KSMC_datos = await KSMC_personaService.KSMC_obtenerTodas();
      KSMC_setPersonas(KSMC_datos);
    } catch (KSMC_err) {
      KSMC_setError(KSMC_err.message);
    } finally {
      KSMC_setCargando(false);
    }
  }, []);

  useEffect(() => {
    KSMC_cargarPersonas();
  }, [KSMC_cargarPersonas]);

  const KSMC_crearPersona = async (KSMC_datos) => {
    try {
      KSMC_setCargando(true);
      await KSMC_personaService.KSMC_crear(KSMC_datos);
      await KSMC_cargarPersonas();
      return { KSMC_exito: true };
    } catch (KSMC_err) {
      return { KSMC_exito: false, KSMC_error: KSMC_err.message };
    } finally {
      KSMC_setCargando(false);
    }
  };

  const KSMC_actualizarPersona = async (KSMC_id, KSMC_datos) => {
    try {
      KSMC_setCargando(true);
      await KSMC_personaService.KSMC_actualizar(KSMC_id, KSMC_datos);
      await KSMC_cargarPersonas();
      return { KSMC_exito: true };
    } catch (KSMC_err) {
      return { KSMC_exito: false, KSMC_error: KSMC_err.message };
    } finally {
      KSMC_setCargando(false);
    }
  };

  const KSMC_eliminarPersona = async (KSMC_id) => {
    try {
      KSMC_setCargando(true);
      await KSMC_personaService.KSMC_eliminar(KSMC_id);
      await KSMC_cargarPersonas();
      return { KSMC_exito: true };
    } catch (KSMC_err) {
      return { KSMC_exito: false, KSMC_error: KSMC_err.message };
    } finally {
      KSMC_setCargando(false);
    }
  };

  const KSMC_buscarPersonas = async (KSMC_termino) => {
    try {
      KSMC_setCargando(true);
      const KSMC_datos = await KSMC_personaService.KSMC_buscar(KSMC_termino);
      KSMC_setPersonas(KSMC_datos);
    } catch (KSMC_err) {
      KSMC_setError(KSMC_err.message);
    } finally {
      KSMC_setCargando(false);
    }
  };

  return {
    KSMC_personas,
    KSMC_cargando,
    KSMC_error,
    KSMC_crearPersona,
    KSMC_actualizarPersona,
    KSMC_eliminarPersona,
    KSMC_buscarPersonas,
    KSMC_cargarPersonas
  };
}

export default KSMC_usePersonas;
