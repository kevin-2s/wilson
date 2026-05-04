import React from 'react';
import './KSMC_PageLayout.css';

const KSMC_PageLayout = ({ KSMC_modulos, KSMC_moduloActivo, KSMC_alCambiarModulo, KSMC_hijos }) => {
  return (
    <div className="KSMC_PageLayout">
      <aside className="KSMC_PageLayout__sidebar">
        <div className="KSMC_PageLayout__logo">
          <h1>KSMC</h1>
          <span>Gestion de Creditos</span>
        </div>
        <nav className="KSMC_PageLayout__nav">
          {KSMC_modulos.map((KSMC_mod) => (
            <a
              key={KSMC_mod.key}
              href="#"
              className={`KSMC_PageLayout__nav-item ${KSMC_moduloActivo === KSMC_mod.key ? 'KSMC_PageLayout__nav-item--activo' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                KSMC_alCambiarModulo(KSMC_mod.key);
              }}
            >
              {KSMC_mod.label}
            </a>
          ))}
        </nav>
      </aside>
      <main className="KSMC_PageLayout__contenido">{KSMC_hijos}</main>
    </div>
  );
};

export default KSMC_PageLayout;
