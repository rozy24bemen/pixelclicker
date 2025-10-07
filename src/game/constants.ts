export const PIXELS_PER_SQUARE = 10_000;
export const SQUARES_PER_CUBE = 100; // 100 C -> 1 B (prestigio manual revisado)
export const CLICK_POWER_BASE_COST = 100; // costo base
export const CLICK_POWER_COST_FACTOR = 1.15; // crecimiento exponencial (fácil de ajustar)

// Auto-generador básico (Wall 0) - Se compra con P
export const AUTO_CLICKER_BASE_COST = 1000; // Costo base en P
export const AUTO_CLICKER_COST_FACTOR = 2.5; // Factor de escalado

// Generadores avanzados (Wall 1+) - Se compran con C
export const GENERADORES_P_DEFINICION = [
  {
    id: 'cursor',
    nombre: 'Cursor Automático',
    ppsBase: 1,
    costoCBase: 1,
  },
  {
    id: 'mano_robotica',
    nombre: 'Mano Robótica',
    ppsBase: 10,
    costoCBase: 10,
  },
];

export const SAVE_KEY = 'pixelclicker-save-v1';

// Fase 2: Upgrades Globales (Cubos B)
import type { GlobalUpgradeDefinition } from './types';

export const GLOBAL_UPGRADES: GlobalUpgradeDefinition[] = [
  {
    id: 'p_mult',
    nombre: 'Multiplicador Global P',
    descripcion: 'Duplica la generación de P por nivel.',
    baseCostB: 1,
    costFactor: 4,
    type: 'P_MULT',
    valuePerLevel: 2, // x2 cada nivel
  },
  {
    id: 'snowball_mult',
    nombre: 'Refuerzo Bola de Nieve',
    descripcion: 'Aumenta los píxeles iniciales derivados de C completados en +100% cada nivel.',
    baseCostB: 2,
    costFactor: 5,
    type: 'SNOWBALL_MULT',
    valuePerLevel: 2, // x2 al bono base
  },
];
