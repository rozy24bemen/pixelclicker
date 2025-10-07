import React from 'react';
import { GameState } from '../../game/types';
import { gameStore, useGameSelector } from '../../game/store';
import { computePotentialB, canPrestige, performPrestige } from '../../game/prestige';

export const PrestigePanel: React.FC = () => {
  const C = useGameSelector(s => s.recursos.C);
  const B = useGameSelector(s => s.recursos.B);
  const state = gameStore.getState();
  const potential = computePotentialB(state);
  const disabled = !canPrestige(state);
  return (
    <div style={{ marginTop: '1rem', borderTop: '1px solid #333', paddingTop: '0.5rem' }}>
      <h3>Prestigio Manual</h3>
      <p style={{ fontSize: '0.75rem', lineHeight: 1.2 }}>
        Cada {100} C otorgan 1 B al prestigiar. Reinicia P y C conservando B y upgrades globales.
      </p>
      <p style={{ fontSize: '0.75rem', margin: '0.25rem 0' }}>
  C actuales: {C} | B actuales: {B} | Potencial B: <strong>{potential}</strong>
      </p>
      <button disabled={disabled} onClick={() => {
        if (disabled) return;
        const gain = potential;
        const ok = confirm(`Ganarás ${gain} B. ¿Confirmar prestigio?`);
        if (!ok) return;
        performPrestige(state);
        gameStore.recomputePps();
      }}>
        Prestigiar por {potential} B
      </button>
    </div>
  );
};
