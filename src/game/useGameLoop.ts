import { useEffect, useRef } from 'react';
import { gameStore } from './store';
import { saveGame } from './state';

// Game loop determinista: paso lógico fijo de 50ms, con catch-up.
const STEP_MS = 50;
const MAX_STEPS_PER_FRAME = 10; // evita espirales.

export function useGameLoop() {
  const lastRef = useRef(performance.now());
  const accRef = useRef(0);
  const saveRef = useRef(performance.now());
  const runningRef = useRef(true);

  useEffect(() => {
    runningRef.current = true;
    function frame(now: number) {
      const dt = now - lastRef.current;
      lastRef.current = now;
      accRef.current += dt;
      let steps = 0;
      while (accRef.current >= STEP_MS && steps < MAX_STEPS_PER_FRAME) {
        gameStore.tick(STEP_MS / 1000);
        accRef.current -= STEP_MS;
        steps++;
      }
      if (now - saveRef.current > 5000) {
        gameStore.forceSave();
        saveRef.current = now;
      }
      if (runningRef.current) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return () => {
      runningRef.current = false;
      gameStore.forceSave();
    };
  }, []);
}
