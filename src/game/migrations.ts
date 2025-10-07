import { GameState } from './types';
import { GLOBAL_UPGRADES } from './constants';

export const CURRENT_VERSION = 9;

type Migration = (s: GameState) => GameState;

const migrations: Record<number, Migration> = {
  1: (s) => {
    // Asegurar globalUpgrades existe
    if (!s.globalUpgrades) {
      s.globalUpgrades = { items: GLOBAL_UPGRADES.map(u => ({ id: u.id, level: 0 })) };
    } else {
      // Asegurar todos los nuevos upgrades
      for (const def of GLOBAL_UPGRADES) {
        if (!s.globalUpgrades.items.find(i => i.id === def.id)) {
          s.globalUpgrades.items.push({ id: def.id, level: 0 });
        }
      }
    }
    s.version = 2;
    return s;
  },
  2: (s) => {
    if (!s.log_prestigio) s.log_prestigio = [];
    if (!s.runStartTimestamp) s.runStartTimestamp = Date.now();
    if (typeof s.runMaxC !== 'number') s.runMaxC = s.recursos?.C ?? 0;
    s.version = 3;
    return s;
  },
  3: (s) => {
    // Inicializar campos Fase 3
    if (!s.progreso) {
      // fallback defensivo; normalmente siempre existe
      s.progreso = {
        C_total_completados: 0,
        click_power: 1,
        P_por_segundo: 0,
        filled_in_cycle: 0,
        h_unlocked: false,
      } as any;
    } else {
      if (typeof s.progreso.h_unlocked === 'undefined') s.progreso.h_unlocked = false;
    }
    if (!s.bonificaciones) {
      s.bonificaciones = {
        P_multiplicador: 1,
        C_bono_inicial_multiplicador: 1,
        time_speed_multiplier: 1,
        click_power_flat_add: 0,
      };
    } else {
      if (typeof s.bonificaciones.click_power_flat_add !== 'number') s.bonificaciones.click_power_flat_add = 0;
    }
    if (!s.skillTree) {
      s.skillTree = { skillsCompradas: [] };
    }
    s.version = 4;
    return s;
  },
  4: (s) => {
    // Fase 4 inicial: singularidades & desafíos
    if (!(s as any).singularidadUpgrades) {
      (s as any).singularidadUpgrades = { items: [] };
    }
    if (!(s as any).challenges) {
      (s as any).challenges = { completados: [], activo: null };
    } else {
      if (!Array.isArray((s as any).challenges.completados)) (s as any).challenges.completados = [];
      if (typeof (s as any).challenges.activo === 'undefined') (s as any).challenges.activo = null;
    }
    s.version = 5;
    return s;
  },
  5: (s) => {
    if (!(s as any).protocolos) {
      (s as any).protocolos = {
        protocolos_desbloqueados: false,
        slots_comprados: 0,
        lista_protocolos: [],
      };
    }
    s.version = 6;
    return s;
  },
  6: (s) => {
    // Inicializar campos de auditoría en protocolos
    const proto = (s as any).protocolos;
    if (proto && Array.isArray(proto.lista_protocolos)) {
      for (const p of proto.lista_protocolos) {
        if (typeof p.ultima_evaluacion_ok === 'undefined') p.ultima_evaluacion_ok = false;
        if (typeof p.ultimo_error === 'undefined') p.ultimo_error = null;
        if (typeof p.timestamp_ultima_evaluacion === 'undefined') p.timestamp_ultima_evaluacion = 0;
        if (typeof p.timestamp_ultima_ejecucion === 'undefined') p.timestamp_ultima_ejecucion = 0;
      }
    }
    s.version = 7;
    return s;
  },
  7: (s) => {
    // Persistir cooldown transcend: guardamos en progreso.lastTranscendTimestamp
    if (!(s as any).progreso) (s as any).progreso = {};
    if (typeof (s as any).progreso.lastTranscendTimestamp !== 'number') {
      (s as any).progreso.lastTranscendTimestamp = 0;
    }
    s.version = 8;
    return s;
  },
  8: (s) => {
    // Inicializar auto-clicker básico para Wall 0
    if (!s.progreso) s.progreso = {} as any;
    if (typeof s.progreso.auto_clicker_level === 'undefined') {
      s.progreso.auto_clicker_level = 0;
    }
    s.version = 9;
    return s;
  },
};

export function applyMigrations(state: GameState): GameState {
  while (state.version < CURRENT_VERSION) {
    const m = migrations[state.version];
    if (!m) {
      // Si falta migración, forzar avance para evitar bucle; en producción se loguearía.
      state.version = CURRENT_VERSION;
      break;
    }
    state = m(state);
  }
  return state;
}
