import { GameState, SingularidadUpgradeDefinition } from './types';
import { recalcGlobalBonuses } from './prestige';

export const SINGULARIDAD_UPGRADES: SingularidadUpgradeDefinition[] = [
  {
    id: 'time_speed_1',
    nombre: 'Tiempo Fractal',
    descripcion: 'Multiplica la velocidad temporal x1.5 por nivel.',
    baseCostS: 1,
    costFactor: 4,
    type: 'TIME_SPEED_MULT',
    valuePerLevel: 1.5,
  },
  {
    id: 'p_continuum',
    nombre: 'Continuum de P',
    descripcion: 'Multiplica P global x1.2 por nivel.',
    baseCostS: 2,
    costFactor: 5,
    type: 'P_MULT',
    valuePerLevel: 1.2,
  },
  {
    id: 'proto_core',
    nombre: 'Núcleo de Protocolos',
    descripcion: 'Desbloquea la automatización mediante Protocolos (añade 1 slot).',
    baseCostS: 5,
    costFactor: 8,
    type: 'TIME_SPEED_MULT', // efecto neutro adicional (x1.0?); usamos TIME_SPEED_MULT con valuePerLevel=1 para que no altere.
    valuePerLevel: 1.0,
  },
];

function ensureSingularityState(state: GameState) {
  if (!(state as any).singularidadUpgrades) {
    (state as any).singularidadUpgrades = { items: SINGULARIDAD_UPGRADES.map(u => ({ id: u.id, level: 0 })) };
  } else {
    for (const def of SINGULARIDAD_UPGRADES) {
      if (!(state as any).singularidadUpgrades.items.find((i: any) => i.id === def.id)) {
        (state as any).singularidadUpgrades.items.push({ id: def.id, level: 0 });
      }
    }
  }
}

export function checkConversionS(state: GameState) {
  if (state.recursos.H >= 100) {
    state.recursos.H -= 100;
    state.recursos.S += 1;
  }
}

export function buySingularityUpgrade(state: GameState, id: string) {
  ensureSingularityState(state);
  const def = SINGULARIDAD_UPGRADES.find(u => u.id === id);
  if (!def) return;
  const item = (state as any).singularidadUpgrades.items.find((i: any) => i.id === id);
  const cost = Math.floor(def.baseCostS * Math.pow(def.costFactor, item.level));
  if (state.recursos.S < cost) return;
  state.recursos.S -= cost;
  item.level += 1;
  if (id === 'proto_core') {
    if (!(state as any).protocolos) {
      (state as any).protocolos = { protocolos_desbloqueados: true, slots_comprados: 1, lista_protocolos: [] };
    } else {
      (state as any).protocolos.protocolos_desbloqueados = true;
      // primera compra garantiza al menos 1 slot
      if ((state as any).protocolos.slots_comprados < 1) (state as any).protocolos.slots_comprados = 1;
    }
  }
  recalcGlobalBonuses(state);
}

export function transcendGame(state: GameState) {
  // Reset máximo: P,C,B,H, generadores, árbol, log, progreso bola de nieve.
  state.recursos.P = 0;
  state.recursos.C = 0;
  state.recursos.B = 0;
  state.recursos.H = 0;
  state.progreso.C_total_completados = 0;
  state.progreso.filled_in_cycle = 0;
  state.progreso.click_power = 1;
  if (state.skillTree) state.skillTree.skillsCompradas = [];
  if (state.log_prestigio) state.log_prestigio = [];
  // Regenerar generadores
  for (const g of state.generadoresP) { g.cantidad = 0; }
  // run stats
  state.runStartTimestamp = Date.now();
  state.runMaxC = 0;
  // Mantiene: S y upgrades S (ya están), recompensas de recorridos (se integrarán en bonos)
  recalcGlobalBonuses(state);
}
