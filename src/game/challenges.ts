import { GameState, ChallengeDefinition } from './types';
import { recalcGlobalBonuses } from './prestige';

export const CHALLENGES: ChallengeDefinition[] = [
  {
    id: 'ID_SOLO_IDLE',
    nombre: 'Solo Idle',
    descripcion: 'Alcanza 1 H sin mejorar el click power (fijado a 1).',
    meta: { tipo: 'H_REACH', valor: 1 },
    restriccion: { tipo: 'LOCK_CLICK_POWER' },
    recompensa: { tipo: 'P_BASE_MULT', valor: 1.05 }, // +5% base stacking multiplicative
  },
];

export function getChallenge(id: string) { return CHALLENGES.find(c => c.id === id); }

export function startChallenge(state: GameState, id: string) {
  if (!(state as any).challenges) (state as any).challenges = { completados: [], activo: null };
  const chs = (state as any).challenges;
  if (chs.activo) return; // solo uno a la vez
  const def = getChallenge(id); if (!def) return;
  if (chs.completados.includes(id)) return; // ya completado
  chs.activo = id;
  // Aplicar restricciones inmediatas
  switch (def.restriccion.tipo) {
    case 'LOCK_CLICK_POWER':
      state.progreso.click_power = 1;
      break;
  }
}

export function checkChallengeComplete(state: GameState) {
  const chs = (state as any).challenges; if (!chs || !chs.activo) return;
  const def = getChallenge(chs.activo); if (!def) return;
  switch (def.meta.tipo) {
    case 'H_REACH':
      if (state.recursos.H >= def.meta.valor) {
        // Completar
        chs.completados.push(def.id);
        chs.activo = null;
        // Aplicar recompensa permanente
        applyChallengeReward(state, def);
        recalcGlobalBonuses(state);
      }
      break;
  }
}

function applyChallengeReward(state: GameState, def: ChallengeDefinition) {
  // Guardamos recompensas en un array para futura extensión
  if (!(state as any).challengeRewards) (state as any).challengeRewards = [];
  (state as any).challengeRewards.push(def.recompensa);
}

export function applyChallengeRewards(state: GameState) {
  const rewards = (state as any).challengeRewards as { tipo: string; valor: number }[] | undefined;
  if (!rewards) return;
  for (const r of rewards) {
    if (r.tipo === 'P_BASE_MULT') {
      state.bonificaciones.P_multiplicador *= r.valor;
    }
  }
}
