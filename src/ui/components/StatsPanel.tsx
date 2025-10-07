import React from 'react';
import { useGameSelector } from '../../game/store';
import { etaNextSquare, etaNextCube, formatETA, etaFirstSquarePostPrestige } from '../../game/metrics';

export const StatsPanel: React.FC = () => {
  const state = useGameSelector(s => s); // pequeño; optimizar luego con selectores granulares
  const etaC = etaNextSquare(state);
  const etaB = etaNextCube(state);
  const etaPostPrestige = etaFirstSquarePostPrestige(state);
  const snowball = state.progreso.C_total_completados * state.bonificaciones.C_bono_inicial_multiplicador;
  const ppsBase = state.progreso.P_por_segundo / state.bonificaciones.P_multiplicador || 0;
  return (
    <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#1e1e1e', border: '1px solid #333', borderRadius: 4, fontSize: '0.75rem', lineHeight: 1.3 }}>
      <strong>Panel Estratégico</strong>
      <div>Producción Base: {ppsBase.toFixed(2)} P/s</div>
      <div>Multiplicador Global P: x{state.bonificaciones.P_multiplicador.toFixed(2)}</div>
      <div>Producción Total: {state.progreso.P_por_segundo.toFixed(2)} P/s</div>
  <div>ETA 1 C: {formatETA(etaC.seconds)}</div>
      <div>ETA 1 B: {formatETA(etaB.seconds)}</div>
  <div>ETA 1 C (Post-Prestigio estimada): {formatETA(etaPostPrestige.seconds)}</div>
      <div>Bola de Nieve Próx. Ciclo: +{Math.floor(snowball)} P</div>
      <details style={{ marginTop: '0.5rem' }}>
        <summary>Fórmulas</summary>
        <ul style={{ margin: '0.25rem 0 0 1rem', padding: 0 }}>
          <li>P/s = Σ(gen.cantidad × gen.ppsBase) × P_multiplicador</li>
          <li>Costo Click Power = 100 × 1.15^(nivel-1)</li>
          <li>Costo Generador = costoBase × (cantidad+1)</li>
          <li>Snowball = C_total × SnowballMult</li>
          <li>ETA C = (10000 - P) / (P/s × TimeSpeed)</li>
          <li>ETA B ≈ ETA C × (100 - C)</li>
          <li>ETA C Post-Prestigio = 10000 / (P/s actual × TimeSpeed) (ignora B potencial extra)</li>
        </ul>
        <p style={{ margin: '0.25rem 0 0', opacity: 0.7 }}>Nota: No incluye efectos de clic activo ni ventanas temporales especiales.</p>
      </details>
    </div>
  );
};
