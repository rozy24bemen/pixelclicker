import { GameState, GlobalUpgradeState, GlobalUpgradeDefinition } from './types';
import { GLOBAL_UPGRADES, SQUARES_PER_CUBE } from './constants';
import { applySkillBonuses } from './skilltree';
import { SINGULARIDAD_UPGRADES } from './singularidad';
import { applyChallengeRewards } from './challenges';

function ensureUpgradeState(state: GameState) {
  if (!state.globalUpgrades) {
    state.globalUpgrades = { items: GLOBAL_UPGRADES.map(u => ({ id: u.id, level: 0 })) } as GlobalUpgradeState;
  }
}

export function computePotentialB(state: GameState) {
  return Math.floor(state.recursos.C / SQUARES_PER_CUBE);
}

export function canPrestige(state: GameState) {
  return computePotentialB(state) > 0;
}

export function performPrestige(state: GameState) {
  const gain = computePotentialB(state);
  if (gain <= 0) return 0;
  const now = Date.now();
  // Registrar log antes de mutar C
  if (!state.log_prestigio) state.log_prestigio = [];
  const durationSec = state.runStartTimestamp ? (now - state.runStartTimestamp) / 1000 : 0;
  state.log_prestigio.push({
    timestamp: now,
    durationSec,
    cubos_ganados: gain,
    max_C_obtenidos: state.runMaxC ?? state.recursos.C,
    C_total_completados_final: state.progreso.C_total_completados,
  });
  state.recursos.C -= gain * SQUARES_PER_CUBE;
  state.recursos.B += gain;
  prestigeGame(state);
  // Reset run stats
  state.runStartTimestamp = now;
  state.runMaxC = 0;
  return gain;
}

export function buyGlobalUpgrade(state: GameState, id: string) {
  ensureUpgradeState(state);
  const def = GLOBAL_UPGRADES.find(u => u.id === id);
  if (!def) return;
  const item = state.globalUpgrades!.items.find(i => i.id === id)!;
  const cost = Math.floor(def.baseCostB * Math.pow(def.costFactor, item.level));
  if (state.recursos.B < cost) return;
  state.recursos.B -= cost;
  item.level += 1;
  recalcGlobalBonuses(state);
}

export function recalcGlobalBonuses(state: GameState) {
  ensureUpgradeState(state);
  state.bonificaciones.P_multiplicador = 1;
  state.bonificaciones.C_bono_inicial_multiplicador = 1;
  // Reset base time speed (skills aplicarán encima)
  state.bonificaciones.time_speed_multiplier = 1;
  // Aplicar upgrades de singularidad (persisten siempre)
  const sing = (state as any).singularidadUpgrades as { items: { id: string; level: number }[] } | undefined;
  if (sing) {
    for (const def of SINGULARIDAD_UPGRADES) {
      const lvl = sing.items.find(i => i.id === def.id)?.level || 0;
      if (!lvl) continue;
      switch (def.type) {
        case 'TIME_SPEED_MULT':
          state.bonificaciones.time_speed_multiplier *= Math.pow(def.valuePerLevel, lvl);
          break;
        case 'P_MULT':
          state.bonificaciones.P_multiplicador *= Math.pow(def.valuePerLevel, lvl);
          break;
        case 'SNOWBALL_MULT':
          state.bonificaciones.C_bono_inicial_multiplicador *= Math.pow(def.valuePerLevel, lvl);
          break;
      }
    }
  }
  for (const def of GLOBAL_UPGRADES) {
    const lvl = state.globalUpgrades!.items.find(i => i.id === def.id)!.level;
    if (lvl === 0) continue;
    switch (def.type) {
      case 'P_MULT':
        state.bonificaciones.P_multiplicador *= Math.pow(def.valuePerLevel, lvl);
        break;
      case 'SNOWBALL_MULT':
        state.bonificaciones.C_bono_inicial_multiplicador *= Math.pow(def.valuePerLevel, lvl);
        break;
    }
  }
  // Recompensas de desafíos (recorridos)
  applyChallengeRewards(state);
  // Aplicar habilidades
  applySkillBonuses(state);
}

export function prestigeGame(state: GameState) {
  // Reinicia P y C, mantiene B, C_total_completados y bonificaciones recalculadas por upgrades.
  state.recursos.P = 0;
  state.recursos.C = 0;
  state.progreso.filled_in_cycle = 0;
  // Recalcular bonos (por si se cambian reglas futuramente)
  recalcGlobalBonuses(state);
}
