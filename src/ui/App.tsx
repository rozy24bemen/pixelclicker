import React from 'react';
import { useGameLoop } from '../game/useGameLoop';
import { gameStore, useGameSelector } from '../game/store';
import { exportGame, importGame } from '../game/state';
import { GameGrid } from './components/GameGrid';
import { ResourcePanel } from './components/ResourcePanel';
import { UpgradesPanel } from './components/UpgradesPanel';
import { GeneratorsPanel } from './components/GeneratorsPanel';
import { PrestigePanel } from './components/PrestigePanel';
import { StatsPanel } from './components/StatsPanel';
import { PrestigeLogPanel } from './components/PrestigeLogPanel';
import { SkillTreePanel } from './components/SkillTreePanel';
import { SingularityPanel } from './components/SingularityPanel';
import { ChallengesPanel } from './components/ChallengesPanel';
import { ProtocolsPanel } from './components/ProtocolsPanel';
import { TranscendenceScreen } from './components/TranscendenceScreen';

export const App: React.FC = () => {
  useGameLoop();
  
  // Selectores para determinar el progreso y desbloqueos
  const recursos = useGameSelector(s => s.recursos);
  const progreso = useGameSelector(s => s.progreso);
  const protocolos = useGameSelector(s => (s as any).protocolos || { protocolos_desbloqueados: false });
  const isCompleted = useGameSelector(s => !!(s as any).gameCompletion?.isCompleted);

  // ----------------------------------------------------
  // 🚪 Lógica de Desbloqueo Visual (Walls Gated)
  // ----------------------------------------------------
  
  // Wall 1: Automatización básica (al ver primer C)
  const isCUnlocked = recursos.C > 0 || recursos.B > 0 || recursos.H > 0 || recursos.S > 0;
  
  // Wall 2: Prestigio avanzado (al obtener primer B)
  const isBUnlocked = recursos.B > 0 || recursos.H > 0 || recursos.S > 0;
  
  // Wall 3: Especialización (flag específico de H unlock)
  const isHUnlocked = progreso.h_unlocked || recursos.S > 0;
  
  // Wall 4/5: Singularidades y meta-juego (al obtener primer S)
  const isSUnlocked = recursos.S > 0;
  
  // Wall 9: Protocolos de automatización (upgrade de singularidad)
  const isProtocolsUnlocked = protocolos.protocolos_desbloqueados;

  return (
    <>
      {/* 🌟 Wall 10: Trascendencia Final (Exclusiva) */}
      <TranscendenceScreen />
      
      <div style={{ fontFamily: 'system-ui', padding: '1rem', color: '#eee', background: '#121212', minHeight: '100vh' }}>
        <h1 style={{ marginTop: 0 }}>🌌 Pixel Clicker: El Incremental Infinito</h1>
        
        {/* 🎯 Indicador de Progreso de Walls */}
        <div style={{ 
          marginBottom: '1rem', 
          padding: '0.5rem', 
          background: '#1a1a2e', 
          border: '1px solid #333', 
          borderRadius: '6px',
          fontSize: '0.65rem'
        }}>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ color: '#4CAF50' }}>🟢 Wall 0: Núcleo</span>
            <span style={{ color: isCUnlocked ? '#4CAF50' : '#666' }}>{isCUnlocked ? '🟢' : '🔒'} Wall 1: Auto</span>
            <span style={{ color: isBUnlocked ? '#4CAF50' : '#666' }}>{isBUnlocked ? '🟢' : '🔒'} Wall 2: Prestigio</span>
            <span style={{ color: isHUnlocked ? '#4CAF50' : '#666' }}>{isHUnlocked ? '🟢' : '🔒'} Wall 3: Skills</span>
            <span style={{ color: isSUnlocked ? '#4CAF50' : '#666' }}>{isSUnlocked ? '🟢' : '🔒'} Wall 4-5: Meta</span>
            <span style={{ color: isProtocolsUnlocked ? '#4CAF50' : '#666' }}>{isProtocolsUnlocked ? '🟢' : '🔒'} Wall 9: Protocolos</span>
            <span style={{ color: isCompleted ? '#FFD700' : '#666' }}>{isCompleted ? '👑' : '🔒'} Wall 10: Victoria</span>
          </div>
        </div>
        
        {/* ⚡ WALL 0: Núcleo Base (Siempre Visible) */}
        <ResourcePanel recursos={recursos} progreso={progreso} />
        <GameGrid progreso={progreso} onClick={() => gameStore.click()} />
        <UpgradesPanel />
        <StatsPanel />
        
        {/* � Hint para Wall 1 */}
        {!isCUnlocked && recursos.P >= 5000 && (
          <div style={{ 
            margin: '0.5rem 0', 
            padding: '0.5rem', 
            background: '#2a2a1a', 
            border: '1px solid #4a4a2a', 
            borderRadius: '4px',
            fontSize: '0.7rem',
            color: '#ffd700'
          }}>
            💡 <strong>Próximo Wall:</strong> Alcanza 10,000 P para convertir a tu primer Cuadrado (C) y desbloquear automatización!
          </div>
        )}
        
        {/* �🔄 WALL 1: Automatización y Conversión (Desbloqueado al obtener C) */}
        {isCUnlocked && (
          <>
            <GeneratorsPanel />
            <PrestigePanel />
          </>
        )}
        
        {/* � Hint para Wall 2 */}
        {isCUnlocked && !isBUnlocked && recursos.C >= 50 && (
          <div style={{ 
            margin: '0.5rem 0', 
            padding: '0.5rem', 
            background: '#1a2a2a', 
            border: '1px solid #2a4a4a', 
            borderRadius: '4px',
            fontSize: '0.7rem',
            color: '#87ceeb'
          }}>
            💡 <strong>Próximo Wall:</strong> Usa Prestigio para convertir 100 C → 1 B y desbloquear multiplicadores globales!
          </div>
        )}
        
        {/* �📊 WALL 2: Prestigio Avanzado (Desbloqueado al obtener B) */}
        {isBUnlocked && (
          <PrestigeLogPanel />
        )}
        
        {/* 💡 Hint para Wall 3 */}
        {isBUnlocked && !isHUnlocked && recursos.B >= 5000 && (
          <div style={{ 
            margin: '0.5rem 0', 
            padding: '0.5rem', 
            background: '#2a1a2a', 
            border: '1px solid #4a2a4a', 
            borderRadius: '4px',
            fontSize: '0.7rem',
            color: '#dda0dd'
          }}>
            💡 <strong>Próximo Wall:</strong> Acumula 10,000 B para desbloquear Hipercubos (H) y el Árbol de Habilidades!
          </div>
        )}
        
        {/* 🌳 WALL 3: Especialización (Desbloqueado por flag h_unlocked) */}
        {isHUnlocked && (
          <SkillTreePanel />
        )}
        
        {/* 💡 Hint para Wall 4-5 */}
        {isHUnlocked && !isSUnlocked && recursos.H >= 50 && (
          <div style={{ 
            margin: '0.5rem 0', 
            padding: '0.5rem', 
            background: '#2a2a1a', 
            border: '1px solid #4a4a2a', 
            borderRadius: '4px',
            fontSize: '0.7rem',
            color: '#ffa500'
          }}>
            💡 <strong>Próximo Wall:</strong> Convierte 100 H → 1 S para desbloquear Singularidades y Challenges!
          </div>
        )}
        
        {/* ✨ WALL 4/5: Meta-Juego de Singularidades (Desbloqueado al obtener S) */}
        {isSUnlocked && (
          <>
            <SingularityPanel />
            <ChallengesPanel />
          </>
        )}
        
        {/* 💡 Hint para Wall 9 */}
        {isSUnlocked && !isProtocolsUnlocked && recursos.S >= 3 && (
          <div style={{ 
            margin: '0.5rem 0', 
            padding: '0.5rem', 
            background: '#1a1a2a', 
            border: '1px solid #2a2a4a', 
            borderRadius: '4px',
            fontSize: '0.7rem',
            color: '#98fb98'
          }}>
            💡 <strong>Próximo Wall:</strong> Compra el upgrade "Núcleo de Protocolos" para desbloquear automatización avanzada!
          </div>
        )}
        
        {/* 🤖 WALL 9: Automatización Avanzada (Desbloqueado por upgrade proto_core) */}
        {isProtocolsUnlocked && (
          <ProtocolsPanel />
        )}
        
        {/* 💡 Hint para Wall 10 (Victoria Final) */}
        {isProtocolsUnlocked && !isCompleted && recursos.S >= 7 && (
          <div style={{ 
            margin: '0.5rem 0', 
            padding: '0.5rem', 
            background: '#2a2a0a', 
            border: '1px solid #4a4a1a', 
            borderRadius: '4px',
            fontSize: '0.7rem',
            color: '#ffd700'
          }}>
            👑 <strong>Victoria Final:</strong> Alcanza 10 S + completa un Challenge para la Trascendencia Suprema!
          </div>
        )}
        
        {/* 🛠️ Herramientas de Desarrollador (Siempre visibles al final) */}
        <div style={{ 
          marginTop: '2rem', 
          fontSize: '0.7rem', 
          opacity: 0.9, 
          display: 'flex', 
          gap: '0.5rem', 
          flexWrap: 'wrap',
          borderTop: '1px solid #333',
          paddingTop: '1rem'
        }}>
          <button 
            onClick={() => { gameStore.forceSave(); }}
            style={{ padding: '0.3rem 0.6rem', background: '#2a4a2a', border: '1px solid #4a6a4a', borderRadius: '3px', color: '#eee' }}
          >
            💾 Guardar
          </button>
          <button 
            onClick={() => {
              const code = exportGame(gameStore.getState());
              navigator.clipboard?.writeText(code);
              alert('📋 Código de save copiado al portapapeles.');
            }}
            style={{ padding: '0.3rem 0.6rem', background: '#2a2a4a', border: '1px solid #4a4a6a', borderRadius: '3px', color: '#eee' }}
          >
            📤 Exportar
          </button>
          <button 
            onClick={() => {
              const encoded = prompt('📥 Pega el código de save:');
              if (!encoded) return;
              const imported = importGame(encoded);
              if (imported) {
                // Forzar recarga manual para simplicidad
                location.reload();
              } else {
                alert('❌ Importación fallida.');
              }
            }}
            style={{ padding: '0.3rem 0.6rem', background: '#4a2a2a', border: '1px solid #6a4a4a', borderRadius: '3px', color: '#eee' }}
          >
            📥 Importar
          </button>
          <button 
            onClick={() => {
              const confirmed = confirm('🔄 ¿Estás seguro de que quieres reiniciar completamente tu progreso? Esta acción no se puede deshacer.');
              if (confirmed) {
                gameStore.resetGame();
              }
            }}
            style={{ padding: '0.3rem 0.6rem', background: '#4a1a1a', border: '1px solid #6a2a2a', borderRadius: '3px', color: '#ff9999' }}
          >
            🔄 Reset Total
          </button>
          <button 
            onClick={() => {
              gameStore.multiplyResources();
              alert('🚀 Recursos multiplicados x10!');
            }}
            style={{ padding: '0.3rem 0.6rem', background: '#1a1a4a', border: '1px solid #2a2a6a', borderRadius: '3px', color: '#9999ff' }}
          >
            🚀 x10 Recursos
          </button>
        </div>
      </div>
    </>
  );
};
