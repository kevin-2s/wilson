import React from 'react';
import './KSMC_Modal.css';

const KSMC_Modal = ({
  KSMC_abierto = false,
  KSMC_alCerrar,
  KSMC_titulo = '',
  KSMC_hijos
}) => {
  if (!KSMC_abierto) return null;

  return (
    <div className="KSMC_Modal__overlay" onClick={KSMC_alCerrar}>
      <div className="KSMC_Modal__contenido" onClick={(e) => e.stopPropagation()}>
        <div className="KSMC_Modal__header">
          <h2 className="KSMC_Modal__titulo">{KSMC_titulo}</h2>
          <button className="KSMC_Modal__cerrar" onClick={KSMC_alCerrar}>
            &times;
          </button>
        </div>
        <div className="KSMC_Modal__cuerpo">{KSMC_hijos}</div>
      </div>
    </div>
  );
};

export default KSMC_Modal;
