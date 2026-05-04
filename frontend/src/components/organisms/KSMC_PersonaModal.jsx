import React from 'react';
import KSMC_Modal from '../atoms/KSMC_Modal';
import KSMC_PersonaForm from '../molecules/KSMC_PersonaForm';
import './KSMC_PersonaModal.css';

const KSMC_PersonaModal = ({
  KSMC_abierto = false,
  KSMC_alCerrar,
  KSMC_personaInicial = null,
  KSMC_alGuardar
}) => {
  return (
    <KSMC_Modal
      KSMC_abierto={KSMC_abierto}
      KSMC_alCerrar={KSMC_alCerrar}
      KSMC_titulo={KSMC_personaInicial ? 'Editar Persona' : 'Nueva Persona'}
    >
      <KSMC_PersonaForm
        KSMC_personaInicial={KSMC_personaInicial}
        KSMC_alEnviar={KSMC_alGuardar}
        KSMC_cancelando={true}
      />
    </KSMC_Modal>
  );
};

export default KSMC_PersonaModal;
