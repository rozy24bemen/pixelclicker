import React from 'react';
import { useGameSelector, gameStore } from '../../game/store';
import { CHALLENGES } from '../../game/challenges';
import { formatNumber } from '../../game/formulas';

export const ChallengesPanel: React.FC = () => {
  const recursos = useGameSelector(s => s.recursos);
  const challengesState = useGameSelector(s => (s as any).challenges || { completados: [], activo: null });
  const activo = challengesState.activo as string | null;
  const completados: string[] = challengesState.completados || [];

  const progresoActivo = React.useMemo(() => {
    if (!activo) return null;
    const def = CHALLENGES.find(c => c.id === activo); if (!def) return null;
    switch (def.meta.tipo) {
      case 'H_REACH':
        return `${formatNumber(recursos.H)} / ${def.meta.valor} H`;
      default:
        return '---';
    }
  }, [activo, recursos.H]);

  return (
    <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#1c1c1c', border: '1px solid #333', borderRadius: 4 }}>
      <h3 style={{ marginTop: 0 }}>Recorridos (Challenges)</h3>
      {activo && (
        <div style={{ padding: '0.5rem', background: '#263238', borderRadius: 4, marginBottom: '0.75rem', fontSize: '0.7rem' }}>
          <strong>Activo:</strong> {activo} | Progreso: {progresoActivo}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {CHALLENGES.map(ch => {
          const isCompleted = completados.includes(ch.id);
          const isActive = activo === ch.id;
          const canStart = !activo && !isCompleted;
          let restr = '';
          switch (ch.restriccion.tipo) {
            case 'LOCK_CLICK_POWER': restr = 'Click Power fijado en 1'; break;
            default: restr = 'Sin restricción';
          }
          let metaTxt = '';
          switch (ch.meta.tipo) {
            case 'H_REACH': metaTxt = `Alcanza ${ch.meta.valor} H`; break;
            default: metaTxt = 'Meta desconocida';
          }
          let recompensa = '';
            if (ch.recompensa.tipo === 'P_BASE_MULT') recompensa = `+${((ch.recompensa.valor - 1)*100).toFixed(1)}% P Base Permanente`;
          return (
            <div key={ch.id} style={{ display: 'flex', gap: '0.75rem', fontSize: '0.7rem', background: '#222', padding: '0.5rem', borderRadius: 4, alignItems: 'center' }}>
              <button
                disabled={!canStart}
                onClick={() => gameStore.startChallenge(ch.id)}
                style={{
                  background: isCompleted ? '#2e7d32' : isActive ? '#1565c0' : canStart ? '#4e342e' : '#444',
                  border: 'none',
                  color: '#fff',
                  padding: '0.4rem 0.6rem',
                  borderRadius: 4,
                  cursor: canStart ? 'pointer' : 'default'
                }}
                title={isCompleted ? 'Completado' : isActive ? 'Challenge en curso' : 'Iniciar challenge'}
              >{isCompleted ? '✔' : isActive ? '▶' : 'Iniciar'}</button>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{ch.nombre}</div>
                <div style={{ opacity: 0.8 }}>{ch.descripcion}</div>
                <div style={{ opacity: 0.65 }}>Meta: {metaTxt}</div>
                <div style={{ opacity: 0.65 }}>Restricción: {restr}</div>
                <div style={{ opacity: 0.65 }}>Recompensa: {recompensa}</div>
              </div>
            </div>
          );
        })}
      </div>
      <details style={{ marginTop: '0.75rem' }}>
        <summary>Notas Meta-Juego</summary>
        <ul style={{ margin: '0.25rem 0 0 1rem', padding: 0, fontSize: '0.65rem' }}>
          <li>Solo un challenge activo a la vez.</li>
          <li>Las recompensas son permanentes y se aplican tras completarse.</li>
          <li>Las restricciones se aplican inmediatamente al iniciar.</li>
        </ul>
      </details>
    </div>
  );
};
