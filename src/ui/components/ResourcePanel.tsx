import React from 'react';
import { Recursos, Progreso } from '../../game/types';
import { formatNumber } from '../../game/formulas';

interface Props { recursos: Recursos; progreso: Progreso; }

export const ResourcePanel: React.FC<Props> = ({ recursos, progreso }) => {
  const { P, C, B, H, S } = recursos;
  
  return (
    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.9rem' }}>
      <div title="Píxeles - Se usan para mejoras"><strong>P</strong>: {formatNumber(P)}</div>
      <div title="Cuadrados - Se obtienen al completar 10,000 P"><strong>C</strong>: {C}</div>
      <div title="Cubos - Se obtienen por prestigio (100 C → 1 B)"><strong>B</strong>: {B}</div>
      {H > 0 && <div title="Hipercubos - Se obtienen al gastar 10,000 B"><strong>H</strong>: {H}</div>}
      {S > 0 && <div title="Singularidades - Se obtienen al gastar 100 H"><strong>S</strong>: {S}</div>}
    </div>
  );
};
