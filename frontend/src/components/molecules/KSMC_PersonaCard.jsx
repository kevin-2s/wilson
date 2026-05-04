import React from 'react';
import './KSMC_PersonaCard.css';

const KSMC_PersonaCard = ({ KSMC_persona, KSMC_alEditar, KSMC_alEliminar }) => {
  const KSMC_colorRol = (KSMC_rol) => {
    switch (KSMC_rol) {
      case 'Administrador':
        return '#805ad5';
      case 'Cliente':
        return '#3182ce';
      case 'Cobrador':
        return '#38a169';
      default:
        return '#718096';
    }
  };

  return (
    <div className="KSMC_PersonaCard">
      <div className="KSMC_PersonaCard__encabezado">
        <h3 className="KSMC_PersonaCard__nombre">{KSMC_persona.nombres}</h3>
        <span
          className="KSMC_PersonaCard__rol"
          style={{ backgroundColor: KSMC_colorRol(KSMC_persona.rol) }}
        >
          {KSMC_persona.rol}
        </span>
      </div>
      <div className="KSMC_PersonaCard__info">
        <p><strong>Identificacion:</strong> {KSMC_persona.identificacion}</p>
        <p><strong>Telefono:</strong> {KSMC_persona.telefono}</p>
        {KSMC_persona.direccion && <p><strong>Direccion:</strong> {KSMC_persona.direccion}</p>}
        {KSMC_persona.calificacion && <p><strong>Calificacion:</strong> {KSMC_persona.calificacion}</p>}
      </div>
      <div className="KSMC_PersonaCard__acciones">
        <button
          className="KSMC_PersonaCard__btn KSMC_PersonaCard__btn--editar"
          onClick={() => KSMC_alEditar(KSMC_persona)}
        >
          Editar
        </button>
        <button
          className="KSMC_PersonaCard__btn KSMC_PersonaCard__btn--eliminar"
          onClick={() => KSMC_alEliminar(KSMC_persona.id_persona)}
        >
          Eliminar
        </button>
      </div>
    </div>
  );
};

export default KSMC_PersonaCard;
