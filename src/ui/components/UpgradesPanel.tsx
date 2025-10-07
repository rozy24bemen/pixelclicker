import React from 'react';
import { GLOBAL_UPGRADES } from '../../game/constants';
import { gameStore, useGameSelector } from '../../game/store';
import { getClickPowerCost, getGlobalUpgradeCost, getAutoClickerCost } from '../../game/formulas';

export const UpgradesPanel: React.FC = () => {
  const clickPower = useGameSelector(s => s.progreso.click_power);
  const autoClickerLevel = useGameSelector(s => s.progreso.auto_clicker_level || 0);
  const P = useGameSelector(s => s.recursos.P);
  const B = useGameSelector(s => s.recursos.B);
  const globalUpgrades = useGameSelector(s => s.globalUpgrades);
  
  const clickPowerCost = getClickPowerCost(clickPower);
  const autoClickerCost = getAutoClickerCost(autoClickerLevel);
  const canAffordClickPower = P >= clickPowerCost;
  const canAffordAutoClicker = P >= autoClickerCost;
  
  return (
    <div style={{ marginTop: '1rem' }}>
      <h3>🔧 Mejoras</h3>
      
      {/* Auto-clicker básico (Wall 0) */}
      <button
        disabled={!canAffordAutoClicker}
        style={{
          background: canAffordAutoClicker ? '#2a4a1a' : '#333',
          color: canAffordAutoClicker ? '#eee' : '#999',
          border: `1px solid ${canAffordAutoClicker ? '#4a6a2a' : '#555'}`,
          padding: '0.5rem',
          borderRadius: '4px',
          cursor: canAffordAutoClicker ? 'pointer' : 'not-allowed',
          marginBottom: '0.5rem',
          display: 'block',
          width: '100%'
        }}
        title={`Auto-generación de píxeles. +1 P/s por nivel. Coste: ${autoClickerCost} P. Gastar P puede reducir tu progreso del cuadrado actual.`}
        onClick={() => { gameStore.buyAutoClicker(); }}>
        ⚡ Auto-Clicker (Nivel {autoClickerLevel}) - {autoClickerLevel} P/s - {autoClickerCost} P
      </button>
      
      {/* Click power manual */}
      <button
        disabled={!canAffordClickPower}
        style={{
          background: canAffordClickPower ? '#2a4a2a' : '#333',
          color: canAffordClickPower ? '#eee' : '#999',
          border: `1px solid ${canAffordClickPower ? '#4a6a4a' : '#555'}`,
          padding: '0.5rem',
          borderRadius: '4px',
          cursor: canAffordClickPower ? 'pointer' : 'not-allowed',
          display: 'block',
          width: '100%'
        }}
        title={`Aumenta +1 al poder de clic. Coste: ${clickPowerCost} P. Gastar P puede reducir tu progreso del cuadrado actual.`}
        onClick={() => { gameStore.buyClickPower(); }}>
        🖱️ Mejorar Poder de Clic (Nivel {clickPower}) - {clickPowerCost} P
      </button>
      <h4 style={{ marginTop: '0.75rem' }}>Upgrades Globales (Cubos B)</h4>
      {GLOBAL_UPGRADES.map(u => {
        const st = globalUpgrades?.items.find(i => i.id === u.id);
        const level = st?.level ?? 0;
        const cost = getGlobalUpgradeCost(u.baseCostB, u.costFactor, level);
        const can = B >= cost;
        return (
          <button key={u.id} disabled={!can} style={{ display: 'block', marginTop: '0.25rem' }}
            title={`${u.descripcion}\nCoste = ${u.baseCostB} * ${u.costFactor}^nivel. Nivel actual: ${level}. Próximo coste: ${cost} B.`}
            onClick={() => { /* reutilizamos prestige buy using direct function for now */ import('../../game/prestige').then(m => { m.buyGlobalUpgrade(gameStore.getState(), u.id); gameStore.recomputePps(); }); }}>
            {u.nombre} Lvl {level} (Coste {cost} B)
          </button>
        );
      })}
    </div>
  );
};
