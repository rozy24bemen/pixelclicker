import React from 'react';
import { useGameSelector } from '../../game/store';
import { getGameCompletion } from '../../game/endgame';
import { formatNumber } from '../../game/formulas';

export const TranscendenceScreen: React.FC = () => {
  const completion = useGameSelector(s => getGameCompletion(s));
  
  if (!completion || !completion.isCompleted) {
    return null; // No mostrar si no está completado
  }

  const stats = completion.finalStats!;
  const completedDate = new Date(completion.completedAt!);
  
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #16213e 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#ffffff',
      zIndex: 1000,
      overflow: 'auto',
      padding: '2rem'
    }}>
      {/* Título Principal */}
      <div style={{
        fontSize: '4rem',
        fontWeight: 'bold',
        background: 'linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4, #ffeaa7)',
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        textAlign: 'center',
        marginBottom: '2rem',
        textShadow: '0 0 20px rgba(255, 255, 255, 0.3)'
      }}>
        🌟 TRASCENDENCIA COMPLETA 🌟
      </div>

      {/* Código de Trascendencia */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        border: '2px solid rgba(255, 255, 255, 0.3)',
        borderRadius: '12px',
        padding: '1.5rem',
        marginBottom: '2rem',
        textAlign: 'center',
        backdropFilter: 'blur(10px)'
      }}>
        <h2 style={{ margin: '0 0 1rem 0', color: '#4ecdc4' }}>
          Código de Trascendencia
        </h2>
        <div style={{
          fontSize: '1.8rem',
          fontFamily: 'monospace',
          letterSpacing: '0.2em',
          color: '#ffeaa7',
          fontWeight: 'bold',
          background: 'rgba(0, 0, 0, 0.3)',
          padding: '0.5rem 1rem',
          borderRadius: '6px',
          border: '1px solid rgba(255, 234, 167, 0.3)'
        }}>
          {completion.transcendenceCode}
        </div>
        <p style={{ 
          margin: '0.5rem 0 0 0', 
          fontSize: '0.9rem', 
          opacity: 0.8 
        }}>
          Tu marca única de dominio del multiverso
        </p>
      </div>

      {/* Estadísticas Finales */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '1rem',
        width: '100%',
        maxWidth: '800px',
        marginBottom: '2rem'
      }}>
        <StatCard 
          title="Singularidades"
          value={formatNumber(stats.totalS)}
          icon="🌌"
          color="#ff6b6b"
        />
        <StatCard 
          title="Trascendencias"
          value={stats.totalTranscends.toString()}
          icon="🔄"
          color="#4ecdc4"
        />
        <StatCard 
          title="Recorridos"
          value={`${stats.challengesCompleted.length}`}
          icon="🏆"
          color="#45b7d1"
        />
        <StatCard 
          title="Runs de Prestigio"
          value={stats.totalPrestigeRuns.toString()}
          icon="✨"
          color="#96ceb4"
        />
      </div>

      {/* Información Adicional */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '8px',
        padding: '1rem',
        textAlign: 'center',
        maxWidth: '600px',
        lineHeight: '1.6'
      }}>
        <h3 style={{ margin: '0 0 0.5rem 0', color: '#96ceb4' }}>
          Victoria Alcanzada
        </h3>
        <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>
          Completado el {completedDate.toLocaleDateString()} a las {completedDate.toLocaleTimeString()}
        </p>
        <p style={{ margin: '0', fontSize: '0.85rem', opacity: 0.8 }}>
          Tiempo de juego: {formatPlayTime(stats.playTimeSeconds)}
        </p>
      </div>

      {/* Mensaje Final */}
      <div style={{
        marginTop: '2rem',
        textAlign: 'center',
        fontSize: '1.1rem',
        fontStyle: 'italic',
        opacity: 0.9,
        maxWidth: '500px'
      }}>
        "Has alcanzado el dominio completo del incremental infinito. 
        Las dimensiones se doblan ante tu maestría. 
        El ciclo eterno de crecimiento ahora te pertenece."
      </div>

      {/* Botón de Reinicio (Opcional) */}
      <div style={{ marginTop: '2rem' }}>
        <button
          onClick={() => window.location.reload()}
          style={{
            background: 'linear-gradient(45deg, #ff6b6b, #4ecdc4)',
            border: 'none',
            color: 'white',
            padding: '0.75rem 2rem',
            borderRadius: '25px',
            fontSize: '1rem',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'transform 0.2s',
          }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
        >
          🔄 Nuevo Viaje
        </button>
      </div>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: string;
  icon: string;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color }) => (
  <div style={{
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '8px',
    padding: '1rem',
    textAlign: 'center',
    border: `1px solid ${color}40`,
    backdropFilter: 'blur(5px)'
  }}>
    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
      {icon}
    </div>
    <h4 style={{ 
      margin: '0 0 0.25rem 0', 
      color: color, 
      fontSize: '0.9rem',
      textTransform: 'uppercase',
      letterSpacing: '0.05em'
    }}>
      {title}
    </h4>
    <div style={{ 
      fontSize: '1.4rem', 
      fontWeight: 'bold',
      color: '#ffffff'
    }}>
      {value}
    </div>
  </div>
);

function formatPlayTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  } else {
    return `${secs}s`;
  }
}