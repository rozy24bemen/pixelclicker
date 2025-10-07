import { createInitialState, loadGame, saveGame } from './state';
import { GameState, GeneradorP } from './types';
import { getClickPowerCost, getGeneradorCost, computeBasePps, getAutoClickerCost, getAutoClickerPPS } from './formulas';
import { PIXELS_PER_SQUARE } from './constants';
import { performPrestige, computePotentialB, recalcGlobalBonuses } from './prestige';
import { canBuySkill, getSkill } from './skilltree';
import { checkConversionS, buySingularityUpgrade, transcendGame } from './singularidad';
import { startChallenge, checkChallengeComplete } from './challenges';
import { runProtocols } from './protocolos';
import { checkVictoryCondition, completeGame, isGameCompleted } from './endgame';

type Listener = () => void;

class GameStore {
  private state: GameState;
  private listeners: Set<Listener> = new Set();
  private lastProtocolsRun = 0;
  private lastTranscendTimestamp = 0; // cache runtime; persistido en progreso.lastTranscendTimestamp
  private static TRANSCEND_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutos

  constructor() {
    this.state = loadGame();
    // Recalcular bonuses (global + skills) y pps iniciales
    recalcGlobalBonuses(this.state);
    this.recomputePps();
    // Inicializar cooldown persistido si existe
    const lt = (this.state as any).progreso?.lastTranscendTimestamp;
    if (typeof lt === 'number') this.lastTranscendTimestamp = lt;
  }

  getState(): GameState { return this.state; }
  subscribe(fn: Listener) { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; }
  private emit() { for (const l of this.listeners) l(); }

  private mutate(mutator: (draft: GameState) => void, silent = false) {
    mutator(this.state);
    if (!silent) this.emit();
  }

  click() {
    this.mutate(s => {
      const baseClick = s.progreso.click_power + (s.bonificaciones.click_power_flat_add || 0);
      const gain = baseClick * s.bonificaciones.P_multiplicador;
      s.recursos.P += gain;
      s.progreso.filled_in_cycle = Math.min(PIXELS_PER_SQUARE, s.progreso.filled_in_cycle + gain);
      this.tryConvertToC(s);
      // Intentar conversión a H si aplica
      if (s.progreso.h_unlocked) this.internalCheckConversionH(s);
    });
  }

  private tryConvertToC(s: GameState) {
    while (s.recursos.P >= PIXELS_PER_SQUARE) {
      s.recursos.P -= PIXELS_PER_SQUARE;
      s.recursos.C += 1;
      s.progreso.C_total_completados += 1;
      if (s.runMaxC == null || s.recursos.C > s.runMaxC) s.runMaxC = s.recursos.C;
      const bono = s.progreso.C_total_completados * s.bonificaciones.C_bono_inicial_multiplicador;
      s.recursos.P += bono;
      s.progreso.filled_in_cycle = Math.min(bono, PIXELS_PER_SQUARE);
    }
  }

  buyClickPower() {
    this.mutate(s => {
      const cost = getClickPowerCost(s.progreso.click_power);
      if (s.recursos.P >= cost) {
        s.recursos.P -= cost;
        s.progreso.click_power += 1;
        
        // 🎯 NUEVA MECÁNICA: Reducir el llenado del cuadrado actual
        // El jugador pierde progreso visual pero gana poder futuro
        const costoEnCuadrado = Math.min(cost, s.progreso.filled_in_cycle);
        s.progreso.filled_in_cycle -= costoEnCuadrado;
      }
    });
  }

  buyAutoClicker() {
    this.mutate(s => {
      const currentLevel = s.progreso.auto_clicker_level || 0;
      const cost = getAutoClickerCost(currentLevel);
      if (s.recursos.P >= cost) {
        s.recursos.P -= cost;
        s.progreso.auto_clicker_level = currentLevel + 1;
        
        // Reducir progreso del cuadrado igual que click power
        const costoEnCuadrado = Math.min(cost, s.progreso.filled_in_cycle);
        s.progreso.filled_in_cycle -= costoEnCuadrado;
        
        // Recalcular P/s
        this.recomputePps();
      }
    });
  }

  buyGenerador(id: string) {
    this.mutate(s => {
      const gen = s.generadoresP.find(g => g.id === id);
      if (!gen) return;
      const cost = getGeneradorCost(gen);
      if (s.recursos.C < cost) return;
      s.recursos.C -= cost;
      gen.cantidad += 1;
      this.recomputePps();
    });
  }

  recomputePps() {
    this.mutate(s => {
      const base = computeBasePps(s.generadoresP);
      const autoClickerLevel = s.progreso.auto_clicker_level || 0;
      const autoClickerPps = getAutoClickerPPS(autoClickerLevel);
      
      s.progreso.P_por_segundo = (base + autoClickerPps) * s.bonificaciones.P_multiplicador;
    }, true);
  }

  tick(dtSec: number) {
    if (dtSec <= 0) return;
    this.mutate(s => {
      const gain = s.progreso.P_por_segundo * dtSec * s.bonificaciones.time_speed_multiplier;
      if (gain > 0) {
        s.recursos.P += gain;
        s.progreso.filled_in_cycle = Math.min(PIXELS_PER_SQUARE, s.progreso.filled_in_cycle + gain);
        this.tryConvertToC(s);
      }
      // Conversión H si aplica
      if (s.progreso.h_unlocked) this.internalCheckConversionH(s);
      // Conversión S y verificación de desafíos
      checkConversionS(s);
      checkChallengeComplete(s);
      // Verificar condición de victoria (Wall 10)
      if (!isGameCompleted(s) && checkVictoryCondition(s)) {
        completeGame(s);
      }
      // Protocolos (throttle ~500ms)
      const now = performance.now();
      if (now - this.lastProtocolsRun >= 500) {
        runProtocols(s);
        this.lastProtocolsRun = now;
      }
    });
  }

  prestige() {
    this.mutate(s => {
      const gained = performPrestige(s);
      if (gained > 0) {
        this.recomputePps();
      }
    });
  }

  // ---- Fase 3: Hipercubos y Árbol ----
  unlockHipercube() {
    this.mutate(s => {
      if (s.progreso.h_unlocked) return;
      if (s.recursos.B < 100) return; // costo de desbloqueo
      s.recursos.B -= 100;
      s.progreso.h_unlocked = true;
    });
  }

  checkConversionH() {
    this.mutate(s => this.internalCheckConversionH(s));
  }

  private internalCheckConversionH(s: GameState) {
    if (!s.progreso.h_unlocked) return;
    while (s.recursos.B >= 10000) {
      s.recursos.B -= 10000;
      s.recursos.H += 1;
    }
  }

  buySkill(id: string) {
    this.mutate(s => {
      if (!canBuySkill(s, id)) return;
      const def = getSkill(id)!;
      s.recursos.H -= def.costoH;
      if (!s.skillTree) s.skillTree = { skillsCompradas: [] };
      s.skillTree.skillsCompradas.push(id);
      // Recalcular bonuses completos (global upgrades + skills)
      recalcGlobalBonuses(s);
      this.recomputePps();
    });
  }

  potentialB() { return computePotentialB(this.state); }

  recomputeBonusesAndPps() {
    this.mutate(s => {
      recalcGlobalBonuses(s);
      this.recomputePps();
    });
  }

  // ---- Singularidades ----
  buySingularityUpgrade(id: string) {
    this.mutate(s => {
      buySingularityUpgrade(s, id);
      this.recomputePps();
    });
  }
  transcend() {
    this.mutate(s => {
      transcendGame(s);
      this.recomputePps();
    });
  }
  // Usado por protocolos (acción transcend_if) respetando cooldown
  transcendIfProtocol() {
    const now = Date.now();
    if (now - this.lastTranscendTimestamp < GameStore.TRANSCEND_COOLDOWN_MS) return;
    this.lastTranscendTimestamp = now;
    this.transcend();
    // Persistir en progreso para evitar abuso via reload
    (this.state as any).progreso.lastTranscendTimestamp = now;
    saveGame(this.state);
  }

  // ---- Desafíos / Recorridos ----
  startChallenge(id: string) {
    this.mutate(s => { startChallenge(s, id); });
  }

  forceSave() { saveGame(this.state); }

  // 🔄 DEBUG: Reset completo del progreso
  resetGame() {
    // Eliminar del localStorage
    localStorage.removeItem('pixelclicker-save-v1');
    
    // Recargar la página para reiniciar completamente
    window.location.reload();
  }

  // 🚀 DEBUG: Multiplicar recursos x10 para testing
  multiplyResources() {
    this.mutate(s => {
      s.recursos.P = Math.floor(s.recursos.P * 10);
      s.recursos.C = Math.floor(s.recursos.C * 10);
      s.recursos.B = Math.floor(s.recursos.B * 10);
      s.recursos.H = Math.floor(s.recursos.H * 10);
      s.recursos.S = Math.floor(s.recursos.S * 10);
      
      // También multiplicar el progreso del cuadrado actual
      s.progreso.filled_in_cycle = Math.min(10000, s.progreso.filled_in_cycle * 10);
    });
  }
}

export const gameStore = new GameStore();

// React hook helper
import { useEffect, useState } from 'react';
export function useGameSelector<T>(selector: (s: GameState) => T): T {
  const [value, setValue] = useState(() => selector(gameStore.getState()));
  useEffect(() => {
    const unsub = gameStore.subscribe(() => {
      setValue(selector(gameStore.getState()));
    });
    return unsub;
  }, [selector]);
  return value;
}
