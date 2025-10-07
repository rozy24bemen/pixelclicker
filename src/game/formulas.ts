import { CLICK_POWER_BASE_COST, CLICK_POWER_COST_FACTOR, AUTO_CLICKER_BASE_COST, AUTO_CLICKER_COST_FACTOR } from './constants';
import { GeneradorP } from './types';

// Costo de mejora de click power (nivel n -> n+1)
export function getClickPowerCost(currentLevel: number) {
  return Math.floor(CLICK_POWER_BASE_COST * Math.pow(CLICK_POWER_COST_FACTOR, currentLevel - 1));
}

// Costo del auto-clicker básico (nivel n -> n+1)
export function getAutoClickerCost(currentLevel: number) {
  return Math.floor(AUTO_CLICKER_BASE_COST * Math.pow(AUTO_CLICKER_COST_FACTOR, currentLevel));
}

// Producción del auto-clicker (P/s)
export function getAutoClickerPPS(level: number) {
  return level; // 1 P/s por nivel
}

// Costo de generador (lineal actual) - se puede cambiar a geométrico más adelante
export function getGeneradorCost(gen: GeneradorP) {
  return gen.costoCBase * (gen.cantidad + 1);
}

// Futuro: costo upgrade global: centralizable aquí
export function getGlobalUpgradeCost(base: number, factor: number, level: number) {
  return Math.floor(base * Math.pow(factor, level));
}

// Notación abreviada (simple) - extender a científica si supera 1e9
export function formatNumber(n: number, digits = 3): string {
  if (!isFinite(n)) return '∞';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs < 1_000) return (abs % 1 === 0 ? abs.toString() : abs.toFixed(2).replace(/\.00$/, ''));
  // Scientific (engineering) notation groups exponent by 3
  const exp = Math.floor(Math.log10(abs));
  const engExp = Math.floor(exp / 3) * 3; // multiple of 3
  const mant = abs / Math.pow(10, engExp);
  const mantStr = mant.toFixed(Math.max(0, digits - 1)).replace(/\.0+$/, '');
  const sign = n < 0 ? '-' : '';
  return `${sign}${mantStr}e${engExp}`;
}

// Producción total P/s sin modificadores futuros complejos
export function computeBasePps(generadores: GeneradorP[]) {
  let total = 0;
  for (const g of generadores) total += g.cantidad * g.ppsBase;
  return total;
}
