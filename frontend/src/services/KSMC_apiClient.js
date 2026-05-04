const KSMC_API_URL = '/api';

const KSMC_apiClient = {
  async KSMC_obtener(KSMC_url) {
    const KSMC_respuesta = await fetch(`${KSMC_API_URL}${KSMC_url}`);
    if (!KSMC_respuesta.ok) {
      const KSMC_error = await KSMC_respuesta.json();
      throw new Error(KSMC_error.KSMC_error || 'Error en la peticion');
    }
    return KSMC_respuesta.json();
  },

  async KSMC_crear(KSMC_url, KSMC_datos) {
    const KSMC_respuesta = await fetch(`${KSMC_API_URL}${KSMC_url}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(KSMC_datos)
    });
    if (!KSMC_respuesta.ok) {
      const KSMC_error = await KSMC_respuesta.json();
      throw new Error(KSMC_error.KSMC_error || 'Error al crear');
    }
    return KSMC_respuesta.json();
  },

  async KSMC_actualizar(KSMC_url, KSMC_datos) {
    const KSMC_respuesta = await fetch(`${KSMC_API_URL}${KSMC_url}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(KSMC_datos)
    });
    if (!KSMC_respuesta.ok) {
      const KSMC_error = await KSMC_respuesta.json();
      throw new Error(KSMC_error.KSMC_error || 'Error al actualizar');
    }
    return KSMC_respuesta.json();
  },

  async KSMC_eliminar(KSMC_url) {
    const KSMC_respuesta = await fetch(`${KSMC_API_URL}${KSMC_url}`, {
      method: 'DELETE'
    });
    if (!KSMC_respuesta.ok) {
      const KSMC_error = await KSMC_respuesta.json();
      throw new Error(KSMC_error.KSMC_error || 'Error al eliminar');
    }
    return KSMC_respuesta.json();
  },

  async KSMC_post(KSMC_url) {
    const KSMC_respuesta = await fetch(`${KSMC_API_URL}${KSMC_url}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    if (!KSMC_respuesta.ok) {
      const KSMC_error = await KSMC_respuesta.json();
      throw new Error(KSMC_error.KSMC_error || 'Error en la peticion');
    }
    return KSMC_respuesta.json();
  }
};

export default KSMC_apiClient;
