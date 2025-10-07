import { GameState } from './types';
import { PIXELS_PER_SQUARE, CLICK_POWER_BASE_COST, CLICK_POWER_COST_FACTOR } from './constants';

export function handleClick(state: GameState) {
  state.recursos.P += state.progreso.click_power * state.bonificaciones.P_multiplicador;
  state.progreso.filled_in_cycle = Math.min(
    PIXELS_PER_SQUARE,
    state.progreso.filled_in_cycle + state.progreso.click_power * state.bonificaciones.P_multiplicador
  );
  checkConversionC(state);
}

export function buyClickPower(state: GameState) {
  const nivel = state.progreso.click_power; // interpretamos click_power como nivel actual de poder
  const costo = Math.floor(CLICK_POWER_BASE_COST * Math.pow(CLICK_POWER_COST_FACTOR, nivel - 1));
  if (state.recursos.P >= costo) {
    state.recursos.P -= costo;
    state.progreso.click_power += 1;
    
    // 🎯 NUEVA MECÁNICA: Reducir el llenado del cuadrado actual
    // El jugador pierde progreso visual pero gana poder futuro
    const costoEnCuadrado = Math.min(costo, state.progreso.filled_in_cycle);
    state.progreso.filled_in_cycle -= costoEnCuadrado;
  }
}

export function checkConversionC(state: GameState) {
  while (state.recursos.P >= PIXELS_PER_SQUARE) {
    state.recursos.P -= PIXELS_PER_SQUARE;
    state.recursos.C += 1;
    state.progreso.C_total_completados += 1;
    startNewCycle(state);
  }
}

export function startNewCycle(state: GameState) {
  const bonoBase = state.progreso.C_total_completados * state.bonificaciones.C_bono_inicial_multiplicador;
  state.recursos.P += bonoBase;
  state.progreso.filled_in_cycle = Math.min(bonoBase, PIXELS_PER_SQUARE);
}

export function recomputeIdle(state: GameState) {
  // Suma pps de generadores
  let total = 0;
  for (const g of state.generadoresP) {
    total += g.cantidad * g.ppsBase;
  }
  state.progreso.P_por_segundo = total * state.bonificaciones.P_multiplicador;
}

export function buyGeneradorP(state: GameState, id: string) {
  const gen = state.generadoresP.find(g => g.id === id);
  if (!gen) return;
  // costo en C escala lineal simple por ahora
  const costo = gen.costoCBase * (gen.cantidad + 1);
  if (state.recursos.C >= costo) {
    state.recursos.C -= costo;
    gen.cantidad += 1;
    recomputeIdle(state);
  }
}

export function applyTick(state: GameState, now: number) {
  const deltaSec = (now - state.lastTick) / 1000 * state.bonificaciones.time_speed_multiplier;
  if (deltaSec <= 0) {
    state.lastTick = now;
    return;
  }
  const gain = state.progreso.P_por_segundo * deltaSec;
  if (gain > 0) {
    state.recursos.P += gain;
    state.progreso.filled_in_cycle = Math.min(
      PIXELS_PER_SQUARE,
      state.progreso.filled_in_cycle + gain
    );
    checkConversionC(state);
  }
  state.lastTick = now;
}
