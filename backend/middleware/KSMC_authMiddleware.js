const jwt = require('jsonwebtoken');
require('dotenv').config();

const KSMC_SECRETO = process.env.JWT_SECRET || 'ksmc_secreto_por_defecto';

function KSMC_verificarToken(KSMC_req, KSMC_res, KSMC_next) {
  const KSMC_auth = KSMC_req.headers.authorization || '';
  const KSMC_token = KSMC_auth.startsWith('Bearer ') ? KSMC_auth.slice(7) : null;

  if (!KSMC_token) {
    return KSMC_res.status(401).json({ KSMC_error: 'No autenticado. Inicie sesion.' });
  }

  try {
    const KSMC_datos = jwt.verify(KSMC_token, KSMC_SECRETO);
    KSMC_req.KSMC_usuario = KSMC_datos;
    KSMC_next();
  } catch (KSMC_error) {
    return KSMC_res.status(401).json({ KSMC_error: 'Token invalido o expirado.' });
  }
}

function KSMC_requerirRol(...KSMC_rolesPermitidos) {
  return (KSMC_req, KSMC_res, KSMC_next) => {
    if (!KSMC_req.KSMC_usuario) {
      return KSMC_res.status(401).json({ KSMC_error: 'No autenticado.' });
    }
    if (!KSMC_rolesPermitidos.includes(KSMC_req.KSMC_usuario.rol)) {
      return KSMC_res.status(403).json({
        KSMC_error: 'No tiene permiso para realizar esta accion.'
      });
    }
    KSMC_next();
  };
}

module.exports = { KSMC_verificarToken, KSMC_requerirRol, KSMC_SECRETO };
