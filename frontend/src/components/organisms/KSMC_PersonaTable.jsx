import React from 'react';
import './KSMC_PersonaTable.css';

const KSMC_PersonaTable = ({
  KSMC_personas = [],
  KSMC_alEditar,
  KSMC_alEliminar
}) => {
  if (KSMC_personas.length === 0) {
    return <div className="KSMC_PersonaTable__vacio">No hay personas registradas</div>;
  }

  return (
    <div className="KSMC_PersonaTable__container">
      <table className="KSMC_PersonaTable">
        <thead>
          <tr>
            <th>ID</th>
            <th>Identificacion</th>
            <th>Nombres</th>
            <th>Telefono</th>
            <th>Rol</th>
            <th>Calificacion</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {KSMC_personas.map((KSMC_persona) => (
            <tr key={KSMC_persona.id_persona}>
              <td>{KSMC_persona.id_persona}</td>
              <td>{KSMC_persona.identificacion}</td>
              <td>{KSMC_persona.nombres}</td>
              <td>{KSMC_persona.telefono}</td>
              <td>
                <span
                  className={`KSMC_PersonaTable__rol KSMC_PersonaTable__rol--${KSMC_persona.rol.toLowerCase()}`}
                >
                  {KSMC_persona.rol}
                </span>
              </td>
              <td>{KSMC_persona.calificacion || '-'}</td>
              <td>
                <span
                  className={`KSMC_PersonaTable__estado ${
                    KSMC_persona.estado === 'activo'
                      ? 'KSMC_PersonaTable__estado--activo'
                      : 'KSMC_PersonaTable__estado--inactivo'
                  }`}
                >
                  {KSMC_persona.estado}
                </span>
              </td>
              <td className="KSMC_PersonaTable__acciones">
                <button
                  className="KSMC_PersonaTable__btn KSMC_PersonaTable__btn--editar"
                  onClick={() => KSMC_alEditar(KSMC_persona)}
                >
                  Editar
                </button>
                <button
                  className="KSMC_PersonaTable__btn KSMC_PersonaTable__btn--eliminar"
                  onClick={() => KSMC_alEliminar(KSMC_persona.id_persona)}
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default KSMC_PersonaTable;
