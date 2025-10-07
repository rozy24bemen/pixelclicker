import React from 'react';
import { useGameSelector, gameStore } from '../../game/store';
import { SKILLS, computeSkillDeltaPps } from '../../game/skilltree';
import { formatNumber } from '../../game/formulas';

export const SkillTreePanel: React.FC = () => {
  const recursos = useGameSelector(s => s.recursos);
  const progreso = useGameSelector(s => s.progreso);
  const purchased = useGameSelector(s => s.skillTree?.skillsCompradas || []);

  const grouped = React.useMemo(() => {
    const by: Record<string, typeof SKILLS> = { click: [], idle: [], prestige: [] } as any;
    for (const sk of SKILLS) by[sk.rama].push(sk);
    for (const k of Object.keys(by)) by[k].sort((a,b)=>a.nivel-b.nivel);
    return by;
  }, []);

  if (!progreso.h_unlocked) {
    return (
      <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#1e1e2a', border: '1px solid #333', borderRadius: 4 }}>
        <h3 style={{ marginTop: 0 }}>Árbol de Habilidades (Bloqueado)</h3>
        <p>Necesitas 100 B para desbloquear Hipercubos.</p>
        <button disabled={recursos.B < 100} onClick={() => gameStore.unlockHipercube()}>Desbloquear (100 B)</button>
      </div>
    );
  }

  return (
    <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#1e1e2a', border: '1px solid #333', borderRadius: 4 }}>
      <h3 style={{ marginTop: 0 }}>Árbol de Habilidades - H disponibles: {formatNumber(recursos.H)}</h3>
  <small style={{ opacity: 0.8 }}>Conversión automática: 10,000 B -&gt; 1 H (mientras esté desbloqueado)</small>
      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
        {(['click','idle','prestige'] as const).map(branch => (
          <div key={branch} style={{ flex: '1 1 250px', minWidth: 200 }}>
            <h4 style={{ textTransform: 'capitalize', margin: '0 0 0.5rem' }}>{branch}</h4>
            {grouped[branch].map(sk => {
              const owned = purchased.includes(sk.id);
              const prereqOk = !sk.prerequisitoId || purchased.includes(sk.prerequisitoId);
              const affordable = recursos.H >= sk.costoH;
              const canBuy = !owned && prereqOk && affordable;
              let vmInfo: string | null = null;
              if (canBuy) {
                const delta = computeSkillDeltaPps(gameStore.getState(), sk.id);
                if (delta) {
                  vmInfo = `ΔP/s: ${delta.deltaPps.toFixed(2)} | VM: ${(delta.vm).toFixed(2)} P/s por H`;
                }
              }
              return (
                <div key={sk.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: 4 }}>
                  <button
                    disabled={!canBuy}
                    onClick={() => gameStore.buySkill(sk.id)}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 4,
                      background: owned ? '#2e7d32' : canBuy ? '#1565c0' : '#444',
                      color: '#fff',
                      border: 'none',
                      cursor: canBuy ? 'pointer' : 'default'
                    }}
                    title={`${sk.nombre}\nCosto: ${sk.costoH} H\n${sk.descripcion || ''}${vmInfo ? '\n' + vmInfo : ''}\n(Nota: VM ignora bonus de snowball y clic activo)`}
                  >{sk.nivel}</button>
                  <div style={{ fontSize: '0.75rem' }}>
                    <div>{sk.nombre}</div>
                    <div style={{ opacity: 0.7 }}>{sk.descripcion}</div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
