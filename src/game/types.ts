export interface Recursos {
  P: number; // Píxeles
  C: number; // Cuadrados
  B: number; // Cubos
  H: number; // Hipercubos
  S: number; // Singularidades
  I: number; // Inercia Temporal
}

export interface Progreso {
  C_total_completados: number; // Para bola de nieve
  click_power: number; // Poder de clic actual
  P_por_segundo: number; // Producción idle base (sin multiplicadores globales adicionales)
  filled_in_cycle: number; // Píxeles rellenados en el ciclo actual (para la cuadrícula visual)
  h_unlocked?: boolean; // Fase 3: Árbol de habilidades desbloqueado
  auto_clicker_level?: number; // Wall 0: Auto-clicker básico (se compra con P)
}

export interface Bonificaciones {
  P_multiplicador: number; // Multiplicador global de P
  C_bono_inicial_multiplicador: number; // Multiplicador de bola de nieve
  time_speed_multiplier: number; // Aceleración temporal
  click_power_flat_add?: number; // Suma plana al poder de clic (skills)
}

export interface GeneradorP {
  id: string;
  cantidad: number; // número comprado
  ppsBase: number; // producción base por segundo por unidad
  nombre: string;
  costoCBase: number; // costo base en C para la primera unidad
}

export interface GameState {
  recursos: Recursos;
  progreso: Progreso;
  bonificaciones: Bonificaciones;
  generadoresP: GeneradorP[];
  globalUpgrades?: GlobalUpgradeState; // Fase 2
  skillTree?: SkillTreeState; // Fase 3 Árbol de habilidades
  log_prestigio?: PrestigeLogEntry[]; // historial de runs
  runStartTimestamp?: number; // ms epoch inicio run actual
  runMaxC?: number; // máximo C alcanzado en el run antes del prestigio
  lastTick: number; // timestamp ms del último tick aplicado
  version: number; // para migraciones futuras
}

export type GameAction =
  | { type: 'CLICK' }
  | { type: 'BUY_CLICK_POWER' }
  | { type: 'BUY_GENERADOR_P'; id: string }
  | { type: 'TICK'; now: number };

// ---- Fase 2: Prestigio (Cubos B) ----
export interface GlobalUpgradeDefinition {
  id: string;
  nombre: string;
  descripcion: string;
  baseCostB: number; // costo inicial en B
  costFactor: number; // multiplicador por nivel
  type: 'P_MULT' | 'SNOWBALL_MULT';
  valuePerLevel: number; // multiplicador incremental (aplicado multiplicativamente o aditivo según type)
}

export interface GlobalUpgradeStateItem {
  id: string;
  level: number;
}

export interface GlobalUpgradeState {
  items: GlobalUpgradeStateItem[];
}

// ---- Registro de Prestigios ----
export interface PrestigeLogEntry {
  timestamp: number; // epoch ms cuando se prestigió
  durationSec: number; // duración del run
  cubos_ganados: number; // B ganados en ese prestigio
  max_C_obtenidos: number; // C alcanzados en el run (max)
  C_total_completados_final: number; // métrica de bola de nieve post-run
}

// ---- Fase 3: Árbol de Habilidades (Hipercubos) ----
export type SkillBranch = 'click' | 'idle' | 'prestige';
export type SkillEffectType = 'P_MULT' | 'CLICK_POWER_ADD' | 'SNOWBALL_MULT' | 'TIME_SPEED_MULT';

export interface SkillDefinition {
  id: string;
  nombre: string;
  rama: SkillBranch;
  nivel: number; // 1..4 dentro de la rama
  costoH: number;
  prerequisitoId?: string; // id de skill anterior en la rama
  efecto: {
    tipo: SkillEffectType;
    valor: number; // Interpretación depende del tipo (multiplicador o suma)
  };
  descripcion?: string;
}

export interface SkillTreeState {
  skillsCompradas: string[]; // ids
}

// ---- Fase 4: Singularidades y Recorridos ----
export interface SingularidadUpgradeDefinition {
  id: string;
  nombre: string;
  descripcion: string;
  baseCostS: number;
  costFactor: number;
  type: 'TIME_SPEED_MULT' | 'P_MULT' | 'SNOWBALL_MULT';
  valuePerLevel: number; // multiplicador por nivel
}

export interface SingularidadUpgradeStateItem { id: string; level: number; }
export interface SingularidadUpgradesState { items: SingularidadUpgradeStateItem[]; }

export interface ChallengeDefinition {
  id: string;
  nombre: string;
  descripcion: string;
  meta: { tipo: 'H_REACH'; valor: number }; // se puede extender con más tipos
  restriccion: { tipo: 'LOCK_CLICK_POWER' } | { tipo: 'NONE' };
  recompensa: { tipo: 'P_BASE_MULT'; valor: number }; // multiplicador permanente aplicado sobre base
}

export interface ChallengeState {
  completados: string[];
  activo: string | null;
  // Podemos trackear progreso adicional futuro
}

// ---- Wall 9: Protocolos de Automatización ----
export interface ProtocoloItem {
  id: number;
  activo: boolean;
  condicion: string; // expresión limitada, p.ej. "P >= 10000"
  accion: string; // nombre de acción mapeada
  // Auditoría (v7+)
  ultima_evaluacion_ok?: boolean; // resultado booleano de la última evaluación
  ultimo_error?: string | null; // error de parseo / ejecución / límite
  timestamp_ultima_evaluacion?: number; // ms epoch
  timestamp_ultima_ejecucion?: number; // ms epoch cuando se disparó la acción
  // Cache AST (no persistir idealmente; puede regenerarse tras carga)
  _cachedAst?: any; // ASTNode; tipado laxo para evitar imports circulares
  _cachedCondStr?: string; // condición con la que se generó el AST
}

export interface ProtocolosState {
  protocolos_desbloqueados: boolean;
  slots_comprados: number;
  lista_protocolos: ProtocoloItem[];
}

declare module './types' { } // noop para evitar isolatedModules warning en algunos builds
