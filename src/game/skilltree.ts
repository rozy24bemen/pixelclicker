import { GameState, SkillDefinition, SkillEffectType } from './types';
import { computeBasePps } from './formulas';

// Definiciones base (3 ramas x 4 niveles)
export const SKILLS: SkillDefinition[] = [
  // Rama click
  { id: 'click_1', nombre: 'Pulso Enfocado', rama: 'click', nivel: 1, costoH: 1, efecto: { tipo: 'CLICK_POWER_ADD', valor: 1 }, descripcion: '+1 poder de clic.' },
  { id: 'click_2', nombre: 'Reflejos', rama: 'click', nivel: 2, costoH: 2, prerequisitoId: 'click_1', efecto: { tipo: 'CLICK_POWER_ADD', valor: 2 }, descripcion: '+2 poder de clic.' },
  { id: 'click_3', nombre: 'Metronomo', rama: 'click', nivel: 3, costoH: 3, prerequisitoId: 'click_2', efecto: { tipo: 'P_MULT', valor: 1.5 }, descripcion: 'x1.5 a generación total.' },
  { id: 'click_4', nombre: 'Hiperclick', rama: 'click', nivel: 4, costoH: 5, prerequisitoId: 'click_3', efecto: { tipo: 'P_MULT', valor: 2 }, descripcion: 'x2 adicional global.' },
  // Rama idle
  { id: 'idle_1', nombre: 'Sincronía', rama: 'idle', nivel: 1, costoH: 1, efecto: { tipo: 'P_MULT', valor: 1.2 }, descripcion: 'x1.2 producción P.' },
  { id: 'idle_2', nombre: 'Armónicos', rama: 'idle', nivel: 2, costoH: 2, prerequisitoId: 'idle_1', efecto: { tipo: 'P_MULT', valor: 1.3 }, descripcion: 'x1.3 producción P.' },
  { id: 'idle_3', nombre: 'Cadena Eficiente', rama: 'idle', nivel: 3, costoH: 3, prerequisitoId: 'idle_2', efecto: { tipo: 'TIME_SPEED_MULT', valor: 1.1 }, descripcion: '+10% velocidad de tiempo.' },
  { id: 'idle_4', nombre: 'Máquina Perfecta', rama: 'idle', nivel: 4, costoH: 5, prerequisitoId: 'idle_3', efecto: { tipo: 'P_MULT', valor: 2 }, descripcion: 'x2 producción P.' },
  // Rama prestige / snowball
  { id: 'prestige_1', nombre: 'Semilla Expandida', rama: 'prestige', nivel: 1, costoH: 1, efecto: { tipo: 'SNOWBALL_MULT', valor: 1.5 }, descripcion: 'x1.5 bola de nieve.' },
  { id: 'prestige_2', nombre: 'Memoria Eterna', rama: 'prestige', nivel: 2, costoH: 2, prerequisitoId: 'prestige_1', efecto: { tipo: 'SNOWBALL_MULT', valor: 1.5 }, descripcion: 'x1.5 bola de nieve.' },
  { id: 'prestige_3', nombre: 'Ritmo Cósmico', rama: 'prestige', nivel: 3, costoH: 3, prerequisitoId: 'prestige_2', efecto: { tipo: 'TIME_SPEED_MULT', valor: 1.1 }, descripcion: '+10% velocidad de tiempo.' },
  { id: 'prestige_4', nombre: 'Ecos Infinitos', rama: 'prestige', nivel: 4, costoH: 5, prerequisitoId: 'prestige_3', efecto: { tipo: 'SNOWBALL_MULT', valor: 2 }, descripcion: 'x2 bola de nieve.' },
];

export function getSkill(id: string) { return SKILLS.find(s => s.id === id); }

export function canBuySkill(state: GameState, id: string): boolean {
  const def = getSkill(id);
  if (!def) return false;
  if (!state.progreso.h_unlocked) return false;
  if (state.skillTree?.skillsCompradas.includes(id)) return false;
  if (state.recursos.H < def.costoH) return false;
  if (def.prerequisitoId && !state.skillTree?.skillsCompradas.includes(def.prerequisitoId)) return false;
  return true;
}

export function applySkillBonuses(state: GameState) {
  // Reset skill-derived bonuses to baseline (skills multiplican adicionalmente)
  if (!state.bonificaciones.click_power_flat_add) state.bonificaciones.click_power_flat_add = 0;
  let clickAdd = 0;
  let pMultSkills = 1;
  let snowballMultSkills = 1;
  let timeSpeedMultSkills = 1;
  const purchased = state.skillTree?.skillsCompradas || [];
  for (const id of purchased) {
    const def = getSkill(id); if (!def) continue;
    switch (def.efecto.tipo as SkillEffectType) {
      case 'CLICK_POWER_ADD':
        clickAdd += def.efecto.valor;
        break;
      case 'P_MULT':
        pMultSkills *= def.efecto.valor;
        break;
      case 'SNOWBALL_MULT':
        snowballMultSkills *= def.efecto.valor;
        break;
      case 'TIME_SPEED_MULT':
        timeSpeedMultSkills *= def.efecto.valor;
        break;
    }
  }
  state.bonificaciones.click_power_flat_add = clickAdd;
  // Multiplicar sobre multiplicadores existentes (global upgrades ya aplicados antes de llamar aquí)
  state.bonificaciones.P_multiplicador *= pMultSkills;
  state.bonificaciones.C_bono_inicial_multiplicador *= snowballMultSkills;
  state.bonificaciones.time_speed_multiplier *= timeSpeedMultSkills;
}

// Calcula el ΔP/s si se comprara la skill (sin mutar el estado real). Retorna incremento y valor marginal por H.
export function computeSkillDeltaPps(state: GameState, id: string): { deltaPps: number; vm: number } | null {
  const def = getSkill(id);
  if (!def) return null;
  if (!state.progreso.h_unlocked) return null;
  if (state.skillTree?.skillsCompradas.includes(id)) return null;
  if (def.prerequisitoId && !state.skillTree?.skillsCompradas.includes(def.prerequisitoId)) return null;
  // Snapshot valores base actuales
  const baseGen = computeBasePps(state.generadoresP);
  const basePmult = state.bonificaciones.P_multiplicador;
  const baseSnow = state.bonificaciones.C_bono_inicial_multiplicador;
  const baseTime = state.bonificaciones.time_speed_multiplier || 1;
  // Aplicar efecto hipotético
  let newPmult = basePmult;
  let newTime = baseTime;
  switch (def.efecto.tipo) {
    case 'P_MULT':
      newPmult *= def.efecto.valor;
      break;
    case 'TIME_SPEED_MULT':
      newTime *= def.efecto.valor;
      break;
    case 'SNOWBALL_MULT':
      // No afecta P/s directo, consideramos 0 delta inmediato
      return { deltaPps: 0, vm: 0 };
    case 'CLICK_POWER_ADD':
      // No afecta P/s idle directo
      return { deltaPps: 0, vm: 0 };
  }
  const currentPps = baseGen * basePmult;
  const newPps = baseGen * newPmult; // time speed se reporta fuera (afecta tiempo efectivo, no P/s numérica base)
  const delta = newPps - currentPps;
  const vm = def.costoH > 0 ? delta / def.costoH : delta;
  return { deltaPps: delta, vm };
}
