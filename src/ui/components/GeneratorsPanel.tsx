import React from 'react';
import { gameStore, useGameSelector } from '../../game/store';
import { getGeneradorCost } from '../../game/formulas';

export const GeneratorsPanel: React.FC = () => {
  const gens = useGameSelector(s => s.generadoresP);
  const C = useGameSelector(s => s.recursos.C);
  return (
    <div style={{ marginTop: '1rem' }}>
      <h3>Generadores de P</h3>
      {gens.map(g => {
        const costo = getGeneradorCost(g);
        const can = C >= costo;
        return (
          <button key={g.id} disabled={!can} style={{ display: 'block', marginBottom: '0.25rem' }}
            title={`+${g.ppsBase} P/s base. Coste = base * (cantidad+1). Próximo coste: ${costo} C.`}
            onClick={() => gameStore.buyGenerador(g.id)}>
            {g.nombre} x{g.cantidad} (Costo {costo} C) (+{g.ppsBase} P/s)
          </button>
        );
      })}
    </div>
  );
};
