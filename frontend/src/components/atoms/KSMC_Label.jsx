import React from 'react';
import './KSMC_Label.css';

const KSMC_Label = ({ KSMC_hijos, KSMC_para = '', KSMC_requerido = false }) => {
  return (
    <label htmlFor={KSMC_para} className="KSMC_Label">
      {KSMC_hijos}
      {KSMC_requerido && <span className="KSMC_Label__requerido">*</span>}
    </label>
  );
};

export default KSMC_Label;
