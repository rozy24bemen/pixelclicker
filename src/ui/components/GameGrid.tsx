import React from 'react';
import { Progreso } from '../../game/types';

interface Props { progreso: Progreso; onClick: () => void }

// Render simplificado: una barra que refleja progreso de 0 a 10,000
export const GameGrid: React.FC<Props> = ({ progreso, onClick }) => {
  const ratio = progreso.filled_in_cycle / 10000;
  
  return (
    <div style={{ marginTop: '1rem' }}>
      <h4 style={{ margin: '0 0 0.5rem 0' }}>🎯 Cuadrado de Píxeles</h4>
      <div
        onClick={() => { onClick(); }}
        style={{
          width: '400px',
          height: '40px',
          border: '1px solid #555',
          cursor: 'pointer',
          position: 'relative',
          background: '#111'
        }}
        title="Haz click para generar Píxeles. Completar 10,000 P genera 1 Cuadrado (C)."
      >
        {/* Barra de progreso principal */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          width: `${Math.min(100, ratio * 100)}%`,
          background: 'linear-gradient(90deg,#39f,#6f9)'
        }} />
        
        <span style={{ 
          position: 'absolute', 
          inset: 0, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          fontSize: '0.8rem',
          textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
          fontWeight: 'bold',
          color: '#fff'
        }}>
          {Math.floor(progreso.filled_in_cycle)} / 10,000
        </span>
      </div>
    </div>
  );
};
