import { GameState, GeneradorP } from './types';
import { GENERADORES_P_DEFINICION, SAVE_KEY } from './constants';
import { applyMigrations, CURRENT_VERSION } from './migrations';
import { recalcGlobalBonuses } from './prestige';

const VERSION = CURRENT_VERSION;

function createInitialGeneradoresP(): GeneradorP[] {
  return GENERADORES_P_DEFINICION.map(g => ({
    id: g.id,
    nombre: g.nombre,
    ppsBase: g.ppsBase,
    costoCBase: g.costoCBase,
    cantidad: 0,
  }));
}

export function createInitialState(): GameState {
  return {
    recursos: { P: 0, C: 0, B: 0, H: 0, S: 0, I: 0 },
    progreso: {
      C_total_completados: 0,
      click_power: 1,
      P_por_segundo: 0,
      filled_in_cycle: 0,
      h_unlocked: false,
    },
    bonificaciones: {
      P_multiplicador: 1,
      C_bono_inicial_multiplicador: 1,
      time_speed_multiplier: 1,
      click_power_flat_add: 0,
    },
    generadoresP: createInitialGeneradoresP(),
    skillTree: { skillsCompradas: [] },
    lastTick: performance.now(),
    version: VERSION,
  };
}

export function saveGame(state: GameState) {
  try {
    const json = JSON.stringify(state);
    localStorage.setItem(SAVE_KEY, json);
  } catch (e) {
    console.warn('No se pudo guardar el juego', e);
  }
}

export function loadGame(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialState();
  let parsed = JSON.parse(raw) as GameState;
  parsed = applyMigrations(parsed);
  recalcGlobalBonuses(parsed);
  return parsed;
  } catch (e) {
    console.warn('Fallo al cargar save, creando nuevo', e);
    return createInitialState();
  }
}

// Export / Import
export function exportGame(state: GameState): string {
  try {
    const minimal = JSON.stringify(state);
    const encoded = btoa(unescape(encodeURIComponent(minimal)));
    return encoded;
  } catch (e) {
    console.warn('Fallo al exportar', e);
    return '';
  }
}

export function importGame(encoded: string): GameState | null {
  try {
    const json = decodeURIComponent(escape(atob(encoded.trim())));
    let parsed = JSON.parse(json) as GameState;
  parsed = applyMigrations(parsed);
  recalcGlobalBonuses(parsed);
    saveGame(parsed);
    return parsed;
  } catch (e) {
    console.warn('Fallo al importar', e);
    return null;
  }
}
