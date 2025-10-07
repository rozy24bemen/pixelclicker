import React, { useState, useEffect, useRef } from 'react';
import { useGameSelector, gameStore } from '../../game/store';
import { formatNumber } from '../../game/formulas';
import { evaluateConditionDetailed } from '../../game/protocolos';

interface EditableProto {
  id: number;
  condicion: string;
  accion: string;
  activo: boolean;
  ultima_evaluacion_ok?: boolean;
  ultimo_error?: string | null;
  timestamp_ultima_evaluacion?: number;
  timestamp_ultima_ejecucion?: number;
}

interface ValidationState {
  [protoId: number]: {
    isValid: boolean;
    error?: string;
  };
}

const ACTION_OPTIONS = [
  { value: 'buyClickPower', label: 'buyClickPower' },
  { value: 'buyGenerator cursor', label: 'buyGenerator <id>' },
  { value: 'buySkill SKILL_ID', label: 'buySkill <skillId>' },
  { value: 'buySingularityUpgrade UPG_ID', label: 'buySingularityUpgrade <upgradeId>' },
  { value: 'prestige', label: 'prestige' },
  { value: 'transcend_if', label: 'transcend_if' },
];

function getProtocolosState(s: any) { return s.protocolos || { protocolos_desbloqueados:false, slots_comprados:0, lista_protocolos:[] }; }

export const ProtocolsPanel: React.FC = () => {
  const state = useGameSelector(s => s);
  const recursos = state.recursos;
  const proto = getProtocolosState(state);
  const [dirty, setDirty] = useState<EditableProto[] | null>(null);
  const [validationState, setValidationState] = useState<ValidationState>({});
  const validationTimeouts = useRef<{ [id: number]: number }>({});

  // Cleanup de timeouts al desmontar
  useEffect(() => {
    return () => {
      Object.values(validationTimeouts.current).forEach(clearTimeout);
    };
  }, []);

  if (!proto.protocolos_desbloqueados) {
    return (
      <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#221a24', border: '1px solid #3a2f42', borderRadius:4 }}>
        <h3 style={{ margin: 0 }}>Protocolos</h3>
        <p style={{ fontSize: '0.7rem', opacity:0.8 }}>Desbloquea el upgrade de Singularidad "Núcleo de Protocolos" para habilitar la automatización.</p>
      </div>
    );
  }

  const lista: EditableProto[] = dirty || proto.lista_protocolos.map((p: any) => ({...p}));

  // Validar condiciones existentes al cargar (solo si no hay dirty state)
  useEffect(() => {
    if (!dirty && proto.lista_protocolos.length > 0) {
      proto.lista_protocolos.forEach((p: any) => {
        if (p.condicion && p.condicion.trim()) {
          validateCondition(p.id, p.condicion);
        }
      });
    }
  }, [dirty, proto.lista_protocolos.length]);
  const slots = proto.slots_comprados;

  function validateCondition(id: number, condicion: string) {
    // Limpiar timeout anterior
    if (validationTimeouts.current[id]) {
      clearTimeout(validationTimeouts.current[id]);
    }
    
    // Debounce de 150ms
    validationTimeouts.current[id] = window.setTimeout(() => {
      if (!condicion || !condicion.trim()) {
        setValidationState(prev => ({ ...prev, [id]: { isValid: false, error: 'Condición vacía' } }));
        return;
      }
      
      const { error } = evaluateConditionDetailed(condicion, state);
      setValidationState(prev => ({
        ...prev,
        [id]: { isValid: !error, error }
      }));
    }, 150);
  }

  function updateProto(id: number, patch: Partial<EditableProto>) {
    const updated = lista.map(p => p.id === id ? { ...p, ...patch } : p);
    setDirty(updated);
    
    // Si se cambió la condición, validarla
    if (patch.condicion !== undefined) {
      validateCondition(id, patch.condicion);
    }
  }

  function addProto() {
    if (lista.length >= slots) return;
    const nextId = lista.length ? Math.max(...lista.map(p=>p.id))+1 : 1;
  const updated = [...lista, { id: nextId, condicion: 'P >= 10000', accion: 'buyClickPower', activo: true }];
    setDirty(updated);
  }

  function save() {
    // Persistir en estado real
    const root: any = gameStore.getState();
    if (!root.protocolos) root.protocolos = { protocolos_desbloqueados:true, slots_comprados:slots, lista_protocolos:[] };
    root.protocolos.lista_protocolos = lista.map(p => ({ id:p.id, condicion:p.condicion.trim(), accion:p.accion, activo:p.activo }));
    gameStore.forceSave();
    setDirty(null);
  }

  function cancel() { setDirty(null); }

  function buySlot() {
    const cost = getSlotCost(slots);
    if (recursos.S < cost) return;
    const root: any = gameStore.getState();
    recursos.S -= cost;
    if (!root.protocolos) root.protocolos = { protocolos_desbloqueados:true, slots_comprados:1, lista_protocolos:[] };
    root.protocolos.slots_comprados += 1;
    gameStore.forceSave();
    setDirty(null);
  }

  return (
    <div style={{ marginTop:'1rem', padding:'0.75rem', background:'#221a24', border:'1px solid #3a2f42', borderRadius:4 }}>
      <h3 style={{ marginTop:0 }}>Protocolos de Automatización</h3>
      <div style={{ fontSize:'0.65rem', opacity:0.8, marginBottom:'0.5rem' }}>Slots: {lista.length}/{slots} | S: {formatNumber(recursos.S)} | Coste Próx. Slot: {formatNumber(getSlotCost(slots))} S</div>
      <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginBottom:'0.5rem' }}>
        <button onClick={addProto} disabled={lista.length>=slots}>Nuevo Protocolo</button>
        <button onClick={buySlot} disabled={recursos.S < getSlotCost(slots)}>Comprar Slot</button>
        {dirty && <><button onClick={save}>Guardar</button><button onClick={cancel}>Cancelar</button></>}
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
        {lista.map(p => {
          const lastExec = p.timestamp_ultima_ejecucion ? timeAgo(p.timestamp_ultima_ejecucion) : '—';
          const lastEval = typeof p.ultima_evaluacion_ok === 'boolean' ? (p.ultima_evaluacion_ok ? '✔' : '✗') : '—';
          const validation = validationState[p.id];
          const hasValidation = validation !== undefined;
          const isValid = hasValidation && validation.isValid;
          const validationError = hasValidation ? validation.error : undefined;
          
          return (
          <div key={p.id} style={{ background:'#2b2230', padding:'0.5rem', borderRadius:4, display:'flex', flexWrap:'wrap', gap:'0.5rem', alignItems:'flex-start' }}>
            <label style={{ fontSize:'0.6rem' }}>Activo <input type="checkbox" checked={p.activo} onChange={e=>updateProto(p.id,{activo:e.target.checked})} /></label>
            <div style={{ display:'flex', flexDirection:'column', flex: 1, minWidth: 180 }}>
              <span style={{ fontSize:'0.55rem', opacity:0.7 }}>Condición</span>
              <input 
                style={{ 
                  fontSize:'0.65rem', 
                  padding:'0.2rem', 
                  minWidth:140,
                  borderColor: hasValidation ? (isValid ? '#4a9444' : '#d44444') : undefined,
                  borderWidth: hasValidation ? '2px' : '1px'
                }} 
                value={p.condicion} 
                onChange={e=>updateProto(p.id,{condicion:e.target.value})} 
              />
              {hasValidation && (
                <div style={{ 
                  fontSize:'0.5rem', 
                  marginTop:'2px',
                  color: isValid ? '#6db46d' : '#ff7a7a'
                }}>
                  {isValid ? '✓ Sintaxis válida' : `✗ ${validationError}`}
                </div>
              )}
            </div>
            <div style={{ display:'flex', flexDirection:'column' }}>
              <span style={{ fontSize:'0.55rem', opacity:0.7 }}>Acción (formato)</span>
              <select style={{ fontSize:'0.65rem', padding:'0.2rem' }} value={p.accion} onChange={e=>updateProto(p.id,{accion:e.target.value})}>
                {ACTION_OPTIONS.map(o=> <option key={o.value} value={o.value}>{o.label}</option> )}
              </select>
            </div>
            <div style={{ fontSize:'0.55rem', opacity:0.6, display:'flex', flexDirection:'column', gap:2 }}>
              <div>Eval: {lastEval}</div>
              <div>Exec: {lastExec}</div>
              {p.ultimo_error && <div style={{ color:'#ff7a7a' }}>Err: {p.ultimo_error}</div>}
            </div>
            <div style={{ flexBasis:'100%', fontSize:'0.5rem', opacity:0.45 }}>Ej: "(P &gt;= 10000 && C &lt; 50) || B &gt; 5" | Acción ejemplo: "buySkill P_BOOST_1"</div>
          </div>
        );})}
      </div>
      <details style={{ marginTop:'0.5rem' }}>
        <summary>Ayuda</summary>
        <ul style={{ fontSize:'0.6rem', margin:'0.25rem 0 0 1rem', padding:0 }}>
          <li>Identificadores permitidos: P, C, B, H, S, click_power, P_por_segundo</li>
          <li>Operadores: &gt; &gt;= &lt; &lt;= == != && || y paréntesis ( )</li>
          <li>Acciones se ejecutan cuando la condición es verdadera al momento del ciclo.</li>
          <li>Límite de {10} acciones por tick para estabilidad.</li>
          <li>Eval muestra el resultado de la última evaluación; Exec el tiempo desde la última ejecución.</li>
          <li>Acciones paramétricas: buyGenerator &lt;id&gt;, buySkill &lt;skillId&gt;, buySingularityUpgrade &lt;upgradeId&gt;, transcend_if (con cooldown).</li>
        </ul>
      </details>
    </div>
  );
};

function getSlotCost(current: number) { return 5 + current * 5; }

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 0) return '0ms';
  if (diff < 1000) return diff + 'ms';
  if (diff < 60000) return Math.floor(diff/1000)+'s';
  return Math.floor(diff/60000)+'m';
}
