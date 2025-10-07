# 🌌 Pixel Clicker: El Incremental Infinito# 🌌 Pixel Clicker: El Incremental Infinito



Un juego incremental completo desarrollado en React + TypeScript que evoluciona desde mecánicas básicas de clicker hasta un sistema de automatización avanzada con trascendencia final.Un juego incremental desarrollado en React + TypeScript que combina mecánicas tradicionales de clicker con sistemas avanzados de automatización y meta-juego estratégico.



## 🎯 Concepto Central## Estado Actual

- Fase 1 implementada: Click, conversión automática P→C, bola de nieve (píxeles iniciales basados en `C_total_completados`).

**Pixel Clicker** es un incremental que progresa a través de 10 "Walls" (murallas) de complejidad creciente, donde cada wall introduce nuevos recursos, mecánicas y layers de profundidad estratégica. El objetivo final es alcanzar la **Trascendencia** mediante el dominio completo de todos los sistemas.- Fase 2 parcial: Prestigio a Cubos (B) y Upgrades Globales (multiplicadores) incorporados.



---## Mecánicas Implementadas

### Fase 1

## 📈 I. Flujo de Progresión: El Camino hacia la Trascendencia| Mecánica | Descripción |

|----------|------------|

### Fase 1-2: Fundación (Walls 1-4)| Click | `handleClick` genera P y avanza el llenado del ciclo (barra). |

```| Conversión a C | Cuando P ≥ 10,000 se consume y añade 1 C. |

PÍXELES (P) → CUADRADOS (C) → CUBOS (B)| Bola de Nieve | Al iniciar nuevo ciclo se añaden P = C_total * multiplicador. |

    ↓             ↓              ↓| Generadores P | Compra con C para producción pasiva (P/s). |

  Manual       Automático    Prestigio| Autosave | Cada 5s y al desmontar. |

```

### Fase 2 (parcial)

- **Píxeles (P)**: Recurso base obtenido por click manual e idle### Herramientas de Predictibilidad

- **Cuadrados (C)**: Auto-conversión cada 100 P + bola de nieve exponencial### Escalabilidad Numérica

- **Cubos (B)**: Prestigio voluntario que resetea P/C pero otorga multiplicadores globales permanentesSe usa notación ingenieril a partir de 1,000: `mantisa e exponente` (exp múltiplo de 3). Ejemplos: 1.23e3, 4.5e6, 7.89e12.



### Fase 3: Especialización (Walls 5-6)  ### Registro de Prestigios

```Cada prestigio almacena: timestamp, duración del run, B ganados, máximo C alcanzado y C_total_completados al cierre. Visible en el panel “Historial de Prestigios”.

HIPERCUBOS (H) ← 10,000 B

        ↓| Elemento | Descripción |

ÁRBOL DE HABILIDADES (3 ramas especializadas)|----------|-------------|

```| Panel Estratégico | Muestra P/s base, multiplicadores y snowball próximo. |

| ETA C | Tiempo estimado para obtener el siguiente Cuadrado. |

- **Hipercubos (H)**: Meta-recurso para comprar skills especializadas| ETA B | Estimación aproximada para el siguiente Cubo (lineal por ahora). |

- **Skills**: Tres ramas (Click, Idle, Prestigio) con efectos multiplicativos únicos| Tooltips | Costos y fórmulas de upgrades y generadores. |



### Fase 4: Meta-Capas (Walls 7-8)| Mecánica | Descripción |

```|----------|------------|

SINGULARIDADES (S) ← 100 H| Prestigio Manual | El jugador decide cuándo prestigiar; cada 100 C se convierten en 1 B. |

        ↓| Cálculo Potencial | UI muestra B potencial antes de confirmar. |

UPGRADES PERMANENTES + DESAFÍOS| Upgrades Globales | Gastan B para multiplicar P o mejorar la bola de nieve. |

```

## Archivos Clave

- **Singularidades (S)**: Recurso supremo para upgrades transcendentales| Archivo | Propósito |

- **Challenges**: Recorridos con restricciones que otorgan bonos permanentes|---------|----------|

- **Trascendencia**: Reset máximo manteniendo solo S y recompensas permanentes| `src/game/types.ts` | Tipos base de estado y upgrades globales. |

| `src/game/constants.ts` | Constantes de costos, definiciones de generadores y upgrades. |

### Wall 9: Automatización Total| `src/game/state.ts` | Creación, carga y guardado de `GameState`. |

```| `src/game/logic.ts` | Lógica de clic, conversión P→C, generadores y ticks. |

PROTOCOLOS DE AUTOMATIZACIÓN| `src/game/prestige.ts` | Lógica de conversión C→B, upgrades globales y prestigio. |

    ↓| `src/game/useGameLoop.ts` | Game loop + autosave. |

MINI-MOTOR DE SCRIPTING SEGURO| `src/ui/components/*` | Componentes UI. |

```

## Flujo de Datos

- **Protocolos**: Sistema de scripting que permite automatizar cualquier acción del juego1. Usuario hace clic → `handleClick` suma P y actualiza barra.

- **Parser robusto**: Soporte de precedencia, paréntesis y validación en tiempo real2. Si P ≥ 10,000 → conversión a C → aplica bola de nieve → revisa conversión a B.

- **Acciones avanzadas**: buySkill, buySingularityUpgrade, transcend_if3. Generadores producen P en cada frame (`applyTick`).

4. Upgrades globales recalculan multiplicadores persistentes.

### Wall 10: Trascendencia Final

```## Upgrades Globales

CONDICIÓN: S ≥ 10 + Challenge CompletadoDefinidos en `GLOBAL_UPGRADES`:

    ↓- Multiplicador Global P: x2 por nivel, coste escalado (1 B base, factor 4).

CÓDIGO DE TRASCENDENCIA ÚNICO- Refuerzo Bola de Nieve: x2 al bono de inicio por nivel (2 B base, factor 5).

```

## Próximas Fases (Plan)

---### Extender Fase 2

- Añadir vista histórica (log) de prestigios y estadísticas.

## 🌳 II. Árbol de Habilidades: Especialización Estratégica- Mostrar proyección de tiempo estimado al siguiente B.



### Ramas Disponibles### Fase 3 (Diseño Futuro)

- Introducir Hipercubos (H), skill tree y minijuego 5×5 Materia Oscura.

#### 🖱️ **Rama Click** - Capa de cálculo de adyacencias para P/s.

- **Enfoque**: Maximizar efficiency de click manual

- **Skills clave**: Multiplicadores P por click, power flat adicional### Fase 4+

- **Estrategia**: Dominio de early game y burst damage- Singularidades (S), Inercia Temporal (I), desafíos, scripting de automatización.



#### ⚡ **Rama Idle**## Comandos

- **Enfoque**: Optimizar producción pasiva (P/s) ```powershell

- **Skills clave**: Multiplicadores de generadores, time speednpm install

- **Estrategia**: Scaling de mid-late game automatizadonpm run dev

```

#### 🔄 **Rama Prestigio** 

- **Enfoque**: Mejorar efficiency del reset cycle## Persistencia

- **Skills clave**: Multiplicadores de bola de nieve, B gainUso de `localStorage` clave `pixelclicker-save-v1`. Migraciones futuras se manejarán vía `version` en el estado.

- **Estrategia**: Aceleración de prestigios para meta-progresión

## Licencia

### Valor Marginal (Vₘ)(Define la licencia aquí, p.ej. MIT)

El sistema incluye cálculo de **valor marginal** que muestra el incremento de P/s por cada Hipercubo invertido en cada skill, facilitando decisiones estratégicas óptimas.

# Pixel Clicker

---

Incremental / Idle enfocado en una cuadrícula de 100×100 píxeles que al llenarse genera 1 **Cuadrado (C)**. Cada Cuadrado completado potencia el siguiente ciclo mediante la mecánica de **Bola de Nieve**.

## ⚙️ III. Sistema de Protocolos: Automatización Avanzada

## Estado Actual (Fase 1 - Núcleo)

### Gramática de CondicionesImplementado:

- Click básico que genera Píxeles (P).

#### Identificadores Permitidos (Whitelist)- Conversión automática de 10,000 P a 1 C.

- `P`, `C`, `B`, `H`, `S`: Recursos básicos- Bola de Nieve: cada C completado otorga P inicial al nuevo ciclo.

- `click_power`: Poder actual de click- Mejoras de Poder de Clic con costo creciente.

- `P_por_segundo`: Producción idle actual- Generadores de P (idle) comprados con C.

- Bucle de juego con `requestAnimationFrame` + autosave cada 5s.

#### Operadores Soportados- Persistencia en `localStorage`.

- **Comparación**: `>`, `>=`, `<`, `<=`, `==`, `!=`

- **Lógicos**: `&&` (AND), `||` (OR)Pendiente (Siguientes Fases):

- **Agrupación**: `()` (paréntesis con precedencia completa)- Prestigio a Cubos (B) y multiplicadores globales.

- Hipercubos (H) y árbol de habilidades.

#### Precedencia (de mayor a menor)- Minijuego Materia Oscura (grid 5×5) que afecta producción.

1. `()` - Paréntesis- Singularidades (S) e Inercia Temporal (I).

2. Comparaciones (`>`, `>=`, etc.)- Retos (Challenges) y Protocolos de automatización avanzada.

3. `&&` - AND lógico  - Trascendencia final.

4. `||` - OR lógico

## Estructura Principal

### Ejemplos de Condiciones```

```javascriptsrc/

// Condición simple  game/

P >= 50000    constants.ts   # Constantes de costos y claves

    types.ts       # Definiciones de interfaces de estado

// Condición compuesta con AND    state.ts       # Creación y carga/guardado de GameState

P >= 10000 && H < 5    logic.ts       # Funciones núcleo Fase 1

    useGameLoop.ts # Hook para ticks y autosave

// Precedencia con paréntesis  ui/

(P >= 100000 && C < 50) || B > 100    App.tsx        # Integración y layout

    components/    # Paneles y grid

// Condición compleja multi-nivel```

(S == 0 && H >= 10) || (S > 0 && P_por_segundo > 1000000)

```## Modelo de Estado (Resumen)

```ts

### Acciones Disponiblesinterface GameState {

  recursos: { P; C; B; H; S; I };

#### Acciones Básicas  progreso: { C_total_completados; click_power; P_por_segundo; filled_in_cycle };

- `buyClickPower`: Mejora poder de click  bonificaciones: { P_multiplicador; C_bono_inicial_multiplicador; time_speed_multiplier };

- `prestige`: Ejecuta prestigio inmediato  generadoresP: { id; cantidad; ppsBase; nombre; costoCBase }[];

  lastTick: number;

#### Acciones Paramétricas  version: number;

- `buyGenerator <ID>`: Compra generador específico}

  - Ejemplo: `buyGenerator cursor````

- `buySkill <SKILL_ID>`: Compra skill del árbol

  - Ejemplo: `buySkill P_BOOST_4`## Lógica Clave Fase 1

- `buySingularityUpgrade <UPGRADE_ID>`: Compra upgrade de singularidad- `handleClick` → suma P y actualiza progreso visual.

  - Ejemplo: `buySingularityUpgrade time_speed_1`- `checkConversionC` → convierte bloques de 10,000 P a C y dispara `startNewCycle`.

- `startNewCycle` → aplica Bola de Nieve: P inicial = C_total_completados * multiplicador.

#### Acción Crítica- `buyClickPower` → mejora incremental de poder de clic (coste exponencial suave).

- `transcend_if`: Ejecuta trascendencia con **cooldown de 5 minutos**- `buyGeneradorP` → añade producción idle (P/s) usando C como costo.

  - **Nota de Seguridad**: El cooldown persiste entre sesiones para evitar abuse- `applyTick` → genera P según producción idle y revisa conversiones.



### Límites de Seguridad## Próxima Fase (2 - Prestigio / Cubos B)

- **Máximo 10 acciones por tick**: Previene loops infinitosAgregar:

- **Throttle de ejecución**: Protocolos se evalúan cada ~500ms máximo  1. `checkConversionB()` → 1 B cada 100 C (o modelo definido). Ajustar balance.

- **Parser seguro**: Sin `eval()`, validación estricta de sintaxis2. `buyGlobalUpgrade(tipo)` → multiplicadores permanentes (P global, refuerzo Bola de Nieve).

- **Auditoría completa**: Tracking de última evaluación, errores y tiempos de ejecución3. `prestigeGame()` → resetea P y C, mantiene B y bonificaciones.



### Ejemplo de Protocolo Avanzado## Scripts

```- `npm run dev` → entorno desarrollo.

Condición: (H >= 20 && S < 3) || (P > 1e12 && click_power < 100)- `npm run build` → build producción.

Acción: buySkill IDLE_BOOST_3- `npm run preview` → previsualizar build.



Condición: S >= 10 && P_por_segundo > 1e6## Balance inicial sugerido

Acción: transcend_if- Coste base click power: 100 P, factor 1.15.

```- Generadores iniciales:

  - Cursor: 1 P/s, coste 1 C.

---  - Mano Robótica: 10 P/s, coste 10 C.



## 🏆 IV. Endgame y Trascendencia## Notas de Diseño

- El progreso debe acelerar perceptiblemente con cada C completado.

### Condición de Victoria- Ajustar multiplicadores antes de introducir B para evitar escalado demasiado rápido.

Para completar **Pixel Clicker** y alcanzar la Trascendencia Final:- Mantener serialización limpia para futuras migraciones (campo `version`).



1. **Singularidades**: Acumular mínimo **10 S**## Licencia

2. **Challenges**: Completar al menos **1 Recorrido**MIT (placeholder).

3. **Automatización**: Dominar el sistema de Protocolos (recomendado)

### Código de Trascendencia
Al cumplir las condiciones, se genera un **Código de Trascendencia único**:

```
TRANSCEND-{HASH_ÚNICO}
```

Este código representa tu dominio completo del multiverso incremental y es único por partida, basado en:
- Timestamp de completación
- Singularidades finales obtenidas  
- Challenges completados
- Progresión general

### Pantalla de Trascendencia
La victoria desbloquea una pantalla épica que incluye:
- 🌟 Código de Trascendencia personalizado
- 📊 Estadísticas finales completas
- ⏱️ Tiempo total de juego
- 🎨 Efectos visuales de celebración premium
- 🔄 Opción de reinicio para nuevo viaje

---

## 🔧 V. Notas del Desarrollador

### Arquitectura del Multiplicador (Orden de Aplicación)
Los bonos se aplican en orden específico para consistencia:

```typescript
// Orden de stacking multiplicativo
1. Upgrades de Singularidad (S)  
2. Upgrades Globales (B)
3. Skills del Árbol de Habilidades (H)
4. Recompensas de Challenges
```

**Ejemplo de cálculo**:
```
P_final = P_base × S_mult × B_mult × H_mult × Challenge_mult
```

### Sistema de Migraciones
El juego utiliza un sistema de migraciones versionadas (actualmente v8) que permite:
- Retrocompatibilidad de saves
- Adición segura de nuevas features
- Inicialización automática de campos faltantes

### Persistencia y Performance  
- **Auto-save**: Cada acción importante  
- **Export/Import**: Códigos base64 para backup manual
- **AST Caching**: Los protocolos parsean condiciones una sola vez para máximo rendimiento
- **Throttling**: Sistemas costosos limitados por tiempo para estabilidad

### Balance Económico
- **Slots de Protocolos**: Coste base 5 S + 5 S por slot existente
- **Cooldown Transcend**: 5 minutos para evitar spam
- **Upgrade proto_core**: Coste escalado (5 S base × 8^nivel)

---

## 🚀 Comenzar a Jugar

### Primeros Pasos
1. **Haz click** para generar Píxeles (P)
2. **Observa** la auto-conversión a Cuadrados (C) con bola de nieve
3. **Compra** generadores para producción idle
4. **Prestigia** cuando tengas suficientes C para generar Cubos (B)
5. **Especialízate** en el Árbol de Habilidades al desbloquear Hipercubos (H)

### Estrategia Media-Avanzada
1. **Diversifica** entre las 3 ramas de skills según tu playstyle
2. **Completa** al menos un Challenge para bonos permanentes
3. **Acumula** Singularidades para upgrades transcendentales
4. **Automatiza** tu estrategia con Protocolos avanzados

### Meta-Juego
1. **Experimenta** con diferentes builds de skills
2. **Optimiza** el timing de trascendencias
3. **Domina** la sintaxis de Protocolos para automatización total
4. **Alcanza** las 10 Singularidades para la Victoria Final

---

## 🎮 Comandos de Desarrollador

### Export/Import
- **Exportar**: Copia código de save al portapapeles
- **Importar**: Restaura partida desde código
- **Guardar**: Forzar persistencia manual

### Debug (Desarrollo)
```javascript
// Acceso directo al store (consola del navegador)
gameStore.getState().recursos.S = 10; // Dar 10 singularidades
gameStore.forceSave(); // Guardar estado
```

---

## 🌟 Desarrollo Técnico

- **Framework**: React 18 + TypeScript
- **Estado**: Custom store con suscripciones
- **Persistencia**: localStorage + migraciones versionadas  
- **Parser**: AST recursivo seguro sin eval()
- **Performance**: Caching, throttling y optimizaciones micro

### Scripts
- `npm run dev` → entorno desarrollo
- `npm run build` → build producción  
- `npm run preview` → previsualizar build

### Extensibilidad
El código está diseñado para facilitar:
- ✅ Nuevos recursos y conversiones
- ✅ Skills adicionales en el árbol  
- ✅ Más challenges y upgrades
- ✅ Acciones de protocolo expandidas
- ✅ Layers de meta-juego adicionales

---

## 📚 Créditos y Filosofía

**Pixel Clicker** representa la evolución natural del género incremental, combinando:

- 🎯 **Accesibilidad**: Mecánicas intuitivas para newcomers
- 🧠 **Profundidad**: Sistemas complejos para veteranos  
- ⚡ **Automatización**: Herramientas avanzadas para mastery
- 🎨 **Polish**: UX cuidada y feedback visual

El juego está diseñado para recompensar tanto el **engagement casual** como la **optimización hardcore**, con múltiples layers de profundidad que se desbloquean progresivamente.

**¡Embárcate en tu viaje hacia la Trascendencia y domina el multiverso incremental!** 🌌✨

---

## 📝 Licencia

MIT License - Este proyecto es de código abierto y puede ser usado, modificado y distribuido libremente.