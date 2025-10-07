import { GameState } from './types';
import { PIXELS_PER_SQUARE, SQUARES_PER_CUBE } from './constants';

export interface ETAResult { seconds: number; reachable: boolean; }

function etaSimple(deficit: number, rate: number): ETAResult {
  if (rate <= 0) return { seconds: Infinity, reachable: false };
  if (deficit <= 0) return { seconds: 0, reachable: true };
  return { seconds: deficit / rate, reachable: true };
}

// ETA para siguiente C (basado solo en P actuales y P/s)
export function etaNextSquare(state: GameState): ETAResult {
  const effectiveRate = state.progreso.P_por_segundo * (state.bonificaciones.time_speed_multiplier || 1);
  const deficit = PIXELS_PER_SQUARE - state.recursos.P;
  return etaSimple(deficit, effectiveRate);
}

// ETA de la primera C si se prestigia ahora (asumiendo que el jugador mantiene upgrades globales y skills, y no gasta B potencial inmediato todavía).
// Simplificación: misma P_por_segundo base, P reinicia a 0.
export function etaFirstSquarePostPrestige(state: GameState): ETAResult {
  const effectiveRate = state.progreso.P_por_segundo * (state.bonificaciones.time_speed_multiplier || 1);
  const deficit = PIXELS_PER_SQUARE; // P=0 tras prestigio
  return etaSimple(deficit, effectiveRate);
}

// ETA para siguiente B: multiplicar ETA medio de un ciclo por ciclos restantes.
// Simplificación inicial: usar ETA del siguiente C como proxy de todos los ciclos.
export function etaNextCube(state: GameState): ETAResult {
  const squaresNeeded = SQUARES_PER_CUBE - state.recursos.C;
  if (squaresNeeded <= 0) return { seconds: 0, reachable: true };
  const etaSquare = etaNextSquare(state);
  if (!etaSquare.reachable || !isFinite(etaSquare.seconds)) return { seconds: Infinity, reachable: false };
  return { seconds: etaSquare.seconds * squaresNeeded, reachable: true };
}

export function formatETA(seconds: number): string {
  if (!isFinite(seconds)) return '∞';
  if (seconds < 1) return '<1s';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const parts = [] as string[];
  if (h) parts.push(h + 'h');
  if (m) parts.push(m + 'm');
  if (s && parts.length < 2) parts.push(s + 's');
  return parts.join(' ') || '0s';
}
