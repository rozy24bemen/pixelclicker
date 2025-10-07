import React from 'react';
import { useGameSelector, gameStore } from '../../game/store';
import { SINGULARIDAD_UPGRADES } from '../../game/singularidad';
import { formatNumber } from '../../game/formulas';

function getUpgradeCost(base: number, factor: number, level: number) {
  return Math.floor(base * Math.pow(factor, level));
}

export const SingularityPanel: React.FC = () => {
  const recursos = useGameSelector(s => s.recursos);
  const singState = useGameSelector(s => (s as any).singularidadUpgrades?.items || []);

  return (
    <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#1a1a26', border: '1px solid #333', borderRadius: 4 }}>
      <h3 style={{ marginTop: 0 }}>Singularidades (S)</h3>
      <div style={{ fontSize: '0.8rem', opacity: 0.85, marginBottom: '0.5rem' }}>
        Las Singularidades son la capa suprema. Conviertes 100 H → 1 S y realizas Transcendencias para acelerar el multiverso.
      </div>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div><strong>S:</strong> {formatNumber(recursos.S)}</div>
        <div><strong>H:</strong> {formatNumber(recursos.H)}</div>
        <button disabled={recursos.H < 100} onClick={() => { /* conversión ya es automática, podríamos forzar check */ gameStore.tick(0); }}>
          Convertir 100 H → 1 S
        </button>
        <button onClick={() => {
          const confirmMsg = `Vas a TRANSCENDER. Esto reinicia: P, C, B, H, Generadores, Árbol de Habilidades, Log de Prestigio y Bola de Nieve.\nSe mantienen: S, Upgrades de Singularidad y Recompensas de Recorridos.\n¿Confirmar?`;
          if (confirm(confirmMsg)) gameStore.transcend();
        }}>Trascender</button>
      </div>
      <hr style={{ margin: '0.75rem 0', borderColor: '#333' }} />
      <h4 style={{ margin: '0 0 0.5rem' }}>Upgrades Permanentes</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        {SINGULARIDAD_UPGRADES.map(up => {
          const level = singState.find((i: any) => i.id === up.id)?.level || 0;
          const cost = getUpgradeCost(up.baseCostS, up.costFactor, level);
          const affordable = recursos.S >= cost;
          let currentMult = 1;
          if (level > 0) currentMult = Math.pow(up.valuePerLevel, level);
          return (
            <div key={up.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.75rem' }}>
              <button
                disabled={!affordable}
                onClick={() => gameStore.buySingularityUpgrade(up.id)}
                title={`${up.nombre}\n${up.descripcion}\nNivel: ${level}\nCosto: ${cost} S`}
                style={{
                  background: affordable ? '#6a1b9a' : '#333',
                  border: 'none',
                  color: '#fff',
                  padding: '0.4rem 0.6rem',
                  borderRadius: 4,
                  cursor: affordable ? 'pointer' : 'default'
                }}
              >Comprar</button>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{up.nombre} (Nivel {level})</div>
                <div style={{ opacity: 0.8 }}>{up.descripcion}</div>
                <div style={{ opacity: 0.7 }}>Multiplicador acumulado: x{currentMult.toFixed(3)}</div>
                <div style={{ opacity: 0.6 }}>Próximo costo: {cost} S</div>
              </div>
            </div>
          );
        })}
      </div>
      <details style={{ marginTop: '0.75rem' }}>
        <summary>Detalles Fórmulas Singularidad</summary>
        <ul style={{ margin: '0.25rem 0 0 1rem', padding: 0, fontSize: '0.7rem' }}>
          <li>Conversión: 100 H → 1 S (procesada automáticamente / manual via tick(0))</li>
          <li>Costos Upgrade: baseCost × costFactor^nivel</li>
          <li>Transcendencia: reinicia todo excepto S, upgrades S y recompensas de recorridos</li>
        </ul>
      </details>
    </div>
  );
};
