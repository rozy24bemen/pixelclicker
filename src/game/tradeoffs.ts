// Utilidades para mostrar los trade-offs de gastos de P
export interface SpendingTradeoff {
  cost: number;
  lossInSquare: number;
  lossPercentage: number;
  wouldAffectSquare: boolean;
}

export function calculateSpendingTradeoff(cost: number, currentFilled: number): SpendingTradeoff {
  const lossInSquare = Math.min(cost, currentFilled);
  const lossPercentage = (lossInSquare / 10000) * 100;
  
  return {
    cost,
    lossInSquare,
    lossPercentage,
    wouldAffectSquare: lossInSquare > 0
  };
}

export function formatTradeoffWarning(tradeoff: SpendingTradeoff): string {
  if (!tradeoff.wouldAffectSquare) {
    return '✅ No afectará el cuadrado actual';
  }
  
  return `⚠️ Perderás ${tradeoff.lossInSquare} P del cuadrado (${tradeoff.lossPercentage.toFixed(1)}%)`;
}

export function getTradeoffColor(tradeoff: SpendingTradeoff): { bg: string; border: string; text: string } {
  if (!tradeoff.wouldAffectSquare) {
    return {
      bg: '#1a4a1a',
      border: '#2a8a2a', 
      text: '#88ff88'
    };
  }
  
  return {
    bg: '#4a2a1a',
    border: '#8a4a2a',
    text: '#ffaa88'
  };
}