import React from 'react';
import { useGameSelector } from '../../game/store';
import { formatNumber } from '../../game/formulas';

function formatDuration(sec: number) {
  if (sec < 60) return `${Math.floor(sec)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  if (m < 60) return `${m}m ${s}s`;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${h}h ${mm}m`;
}

export const PrestigeLogPanel: React.FC = () => {
  const log = useGameSelector(s => s.log_prestigio || []);
  if (!log.length) return (
    <div style={{ marginTop: '1rem', fontSize: '0.7rem', opacity: 0.7 }}>Sin prestigios registrados aún.</div>
  );
  const recent = [...log].slice(-10).reverse();
  return (
    <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#1a1a1a', border: '1px solid #333', borderRadius: 4 }}>
      <strong style={{ fontSize: '0.8rem' }}>Historial de Prestigios</strong>
      <table style={{ width: '100%', marginTop: '0.4rem', borderCollapse: 'collapse', fontSize: '0.65rem' }}>
        <thead>
          <tr style={{ textAlign: 'left' }}>
            <th>Fecha</th>
            <th>Duración</th>
            <th>+B</th>
            <th>Max C</th>
            <th>C_total fin</th>
          </tr>
        </thead>
        <tbody>
          {recent.map((r, i) => (
            <tr key={i} style={{ borderTop: '1px solid #222' }}>
              <td>{new Date(r.timestamp).toLocaleTimeString()}</td>
              <td>{formatDuration(r.durationSec)}</td>
              <td>{r.cubos_ganados}</td>
              <td>{formatNumber(r.max_C_obtenidos)}</td>
              <td>{formatNumber(r.C_total_completados_final)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
