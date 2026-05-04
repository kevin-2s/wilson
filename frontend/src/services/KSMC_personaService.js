import KSMC_apiClient from './KSMC_apiClient';

const KSMC_personaService = {
  async KSMC_obtenerTodas() {
    return KSMC_apiClient.KSMC_obtener('/KSMC-personas');
  },

  async KSMC_obtenerPorId(KSMC_id) {
    return KSMC_apiClient.KSMC_obtener(`/KSMC-personas/${KSMC_id}`);
  },

  async KSMC_crear(KSMC_datos) {
    return KSMC_apiClient.KSMC_crear('/KSMC-personas', KSMC_datos);
  },

  async KSMC_actualizar(KSMC_id, KSMC_datos) {
    return KSMC_apiClient.KSMC_actualizar(`/KSMC-personas/${KSMC_id}`, KSMC_datos);
  },

  async KSMC_eliminar(KSMC_id) {
    return KSMC_apiClient.KSMC_eliminar(`/KSMC-personas/${KSMC_id}`);
  },

  async KSMC_buscar(KSMC_termino) {
    return KSMC_apiClient.KSMC_obtener(`/KSMC-personas/buscar?KSMC_termino=${KSMC_termino}`);
  },

  async KSMC_filtrarPorRol(KSMC_rol) {
    return KSMC_apiClient.KSMC_obtener(`/KSMC-personas/rol/${KSMC_rol}`);
  }
};

export default KSMC_personaService;
