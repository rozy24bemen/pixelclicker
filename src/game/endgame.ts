import { GameState } from './types';

export interface VictoryCondition {
  singularidades: number; // S mínimas requeridas
  challengesCompletados: number; // número de challenges completados
  // Se puede extender con más condiciones futuras
}

export interface GameCompletion {
  isCompleted: boolean;
  completedAt?: number; // timestamp
  transcendenceCode?: string;
  finalStats?: {
    totalS: number;
    totalTranscends: number;
    challengesCompleted: string[];
    playTimeSeconds: number;
    totalPrestigeRuns: number;
  };
}

// Condición de victoria del Wall 10
const VICTORY_CONDITION: VictoryCondition = {
  singularidades: 10, // Requiere 10 S mínimo
  challengesCompletados: 1, // Al menos 1 challenge completado (actualmente solo hay 1)
};

export function checkVictoryCondition(state: GameState): boolean {
  const challenges = (state as any).challenges;
  const completedChallenges = challenges?.completados?.length || 0;
  
  return (
    state.recursos.S >= VICTORY_CONDITION.singularidades &&
    completedChallenges >= VICTORY_CONDITION.challengesCompletados
  );
}

export function generateTranscendenceCode(state: GameState): string {
  const timestamp = Date.now();
  const s = state.recursos.S;
  const challenges = (state as any).challenges?.completados?.length || 0;
  
  // Generar código único basado en progreso y timestamp
  const hash = ((timestamp % 1000000) + s * 1000 + challenges * 100).toString(36).toUpperCase();
  return `TRANSCEND-${hash}`;
}

export function completeGame(state: GameState): GameCompletion {
  if ((state as any).gameCompletion?.isCompleted) {
    return (state as any).gameCompletion; // Ya completado
  }

  const now = Date.now();
  const playTime = state.runStartTimestamp ? Math.floor((now - state.runStartTimestamp) / 1000) : 0;
  const transcends = countTranscendEvents(state);
  const challenges = (state as any).challenges?.completados || [];
  const prestigeRuns = state.log_prestigio?.length || 0;

  const completion: GameCompletion = {
    isCompleted: true,
    completedAt: now,
    transcendenceCode: generateTranscendenceCode(state),
    finalStats: {
      totalS: state.recursos.S,
      totalTranscends: transcends,
      challengesCompleted: [...challenges],
      playTimeSeconds: playTime,
      totalPrestigeRuns: prestigeRuns,
    },
  };

  // Persistir en el estado
  (state as any).gameCompletion = completion;
  
  return completion;
}

function countTranscendEvents(state: GameState): number {
  // Aproximación: cada transcend resetea el log_prestigio, así que contamos S acumuladas
  // En futuro se podría trackear explícitamente
  return Math.floor(state.recursos.S / 2); // Estimación conservadora
}

export function isGameCompleted(state: GameState): boolean {
  return !!(state as any).gameCompletion?.isCompleted;
}

export function getGameCompletion(state: GameState): GameCompletion | null {
  return (state as any).gameCompletion || null;
}