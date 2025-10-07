import { GameState, ProtocoloItem } from './types';
import { gameStore } from './store';

// ================= Parser Robusto con Precedencia y Paréntesis =================
// Gramática (restrictiva para seguridad):
// expression := orExpr
// orExpr := andExpr ( '||' andExpr )*
// andExpr := comparison ( '&&' comparison )*
// comparison := IDENT COMPARATOR NUMBER
//            | '(' expression ')'
// NOTA: Deliberadamente sólo permitimos IDENT COMPARATOR NUMBER, sin comparaciones número vs número ni IDENT vs IDENT.

const COMPARATORS = ['>=','<=','>','<','==','!='] as const;
const LOGICAL_AND = '&&';
const LOGICAL_OR = '||';
const LOGICAL = [LOGICAL_AND, LOGICAL_OR];

// Lista blanca de identificadores (Whitelist) – se ampliará/centralizará en tarea 9
const IDENTIFIERS = ['P','C','B','H','S','click_power','P_por_segundo'] as const;
type Identifier = typeof IDENTIFIERS[number];

type TokenType = 'IDENT' | 'NUMBER' | 'LPAREN' | 'RPAREN' | 'COMPARATOR' | 'LOGICAL';
interface Token { type: TokenType; value: string; }

interface ComparisonNode { type: 'comparison'; identifier: Identifier; comparator: string; value: number; }
interface LogicalNode { type: 'logical'; op: '&&' | '||'; left: ASTNode; right: ASTNode; }
type ASTNode = ComparisonNode | LogicalNode;

interface ParseResult { ast?: ASTNode; error?: string; }

function tokenize(expr: string): ParseResult & { tokens?: Token[] } {
  const tokens: Token[] = [];
  const src = expr.trim();
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { i++; continue; }
    // Two-char operators
    const two = src.slice(i, i+2);
    if (two === '&&' || two === '||' || two === '>=' || two === '<=' || two === '==' || two === '!=') {
      if (two === '&&' || two === '||') tokens.push({ type:'LOGICAL', value: two });
      else tokens.push({ type:'COMPARATOR', value: two });
      i += 2; continue;
    }
    // Single char comparators / parens
    if (ch === '>' || ch === '<') { tokens.push({ type:'COMPARATOR', value: ch }); i++; continue; }
    if (ch === '(') { tokens.push({ type:'LPAREN', value: ch }); i++; continue; }
    if (ch === ')') { tokens.push({ type:'RPAREN', value: ch }); i++; continue; }
    // Number
    if (/[0-9]/.test(ch)) {
      let start = i;
      while (i < src.length && /[0-9.]/.test(src[i])) i++;
      const numStr = src.slice(start, i);
      if (!/^\d+(?:\.\d+)?$/.test(numStr)) return { error: 'Número inválido' };
      tokens.push({ type:'NUMBER', value: numStr });
      continue;
    }
    // Identifier
    if (/[A-Za-z_]/.test(ch)) {
      let start = i;
      while (i < src.length && /[A-Za-z0-9_]/.test(src[i])) i++;
      const ident = src.slice(start, i);
      if (!(IDENTIFIERS as readonly string[]).includes(ident)) return { error: `Identificador no permitido: ${ident}` };
      tokens.push({ type:'IDENT', value: ident });
      continue;
    }
    return { error: `Token inválido: '${ch}'` };
  }
  return { tokens };
}

function parse(expr: string): ParseResult {
  const tokenRes = tokenize(expr);
  if (tokenRes.error) return { error: tokenRes.error };
  const tokens = tokenRes.tokens || [];
  let idx = 0;

  function peek(): Token | undefined { return tokens[idx]; }
  function consume(): Token | undefined { return tokens[idx++]; }
  function expect(type: TokenType, value?: string): Token | undefined {
    const t = peek();
    if (!t || t.type !== type || (value && t.value !== value)) return undefined;
    idx++; return t;
  }

  function parseExpression(): ASTNode | undefined { return parseOr(); }
  function parseOr(): ASTNode | undefined {
    let node = parseAnd();
    while (node && peek()?.type === 'LOGICAL' && peek()!.value === LOGICAL_OR) {
      consume();
      const right = parseAnd();
      if (!right) return undefined;
      node = { type:'logical', op:LOGICAL_OR, left: node, right };
    }
    return node;
  }
  function parseAnd(): ASTNode | undefined {
    let node = parsePrimaryComparison();
    while (node && peek()?.type === 'LOGICAL' && peek()!.value === LOGICAL_AND) {
      consume();
      const right = parsePrimaryComparison();
      if (!right) return undefined;
      node = { type:'logical', op:LOGICAL_AND, left: node, right };
    }
    return node;
  }
  function parsePrimaryComparison(): ASTNode | undefined {
    const t = peek();
    if (!t) return undefined;
    if (t.type === 'LPAREN') {
      consume();
      const inner = parseExpression();
      if (!inner) return undefined;
      if (!expect('RPAREN')) return undefined;
      return inner;
    }
    // Expect IDENT COMPARATOR NUMBER
    const identTok = expect('IDENT');
    if (!identTok) return undefined;
    const compTok = expect('COMPARATOR');
    if (!compTok) return undefined;
    const numTok = expect('NUMBER');
    if (!numTok) return undefined;
    return { type:'comparison', identifier: identTok.value as Identifier, comparator: compTok.value, value: Number(numTok.value) };
  }

  const ast = parseExpression();
  if (!ast) return { error: 'Expresión inválida' };
  if (idx !== tokens.length) return { error: 'Tokens sobrantes al final' };
  return { ast };
}

function evalNode(node: ASTNode, state: GameState): boolean {
  if (node.type === 'comparison') {
    const lhs = getIdentifierValue(state, node.identifier);
    const rhs = node.value;
    switch (node.comparator) {
      case '>=': return lhs >= rhs;
      case '<=': return lhs <= rhs;
      case '>': return lhs > rhs;
      case '<': return lhs < rhs;
      case '==': return lhs === rhs;
      case '!=': return lhs !== rhs;
      default: return false;
    }
  }
  // logical
  if (node.op === '&&') return evalNode(node.left, state) && evalNode(node.right, state);
  if (node.op === '||') return evalNode(node.left, state) || evalNode(node.right, state);
  return false;
}

function getIdentifierValue(state: GameState, id: Identifier): number {
  switch (id) {
    case 'P': return state.recursos.P;
    case 'C': return state.recursos.C;
    case 'B': return state.recursos.B;
    case 'H': return state.recursos.H;
    case 'S': return state.recursos.S;
    case 'click_power': return state.progreso.click_power;
    case 'P_por_segundo': return state.progreso.P_por_segundo;
  }
}

export interface ConditionEvaluation { result: boolean; error?: string; ast?: ASTNode }

export function evaluateConditionDetailed(expr: string, state: GameState, cachedAst?: ASTNode, cachedCond?: string): ConditionEvaluation {
  if (!expr || !expr.trim()) return { result: false, error: 'Vacío' };
  try {
    let ast: ASTNode | undefined;
    if (cachedAst && cachedCond === expr) {
      ast = cachedAst;
    } else {
      const parsed = parse(expr);
      if (parsed.error || !parsed.ast) return { result: false, error: parsed.error };
      ast = parsed.ast;
    }
    return { result: evalNode(ast, state), ast };
  } catch (e:any) {
    return { result: false, error: 'Error de evaluación' };
  }
}

// API previa (compatibilidad)
export function evaluateCondition(expr: string, state: GameState): boolean {
  return evaluateConditionDetailed(expr, state).result;
}

// ================= Acciones soportadas (paramétricas) =================
// Formatos:
//  buyClickPower
//  buyGenerator <ID>
//  buySkill <SKILL_ID>
//  buySingularityUpgrade <UPGRADE_ID>
//  prestige
//  transcend_if
// Nota: transcend_if ejecuta transcend solo si cooldown listo; la condición del protocolo ya es true.

interface ParsedAction { base: string; param?: string; }
function parseAction(actionRaw: string): ParsedAction {
  const parts = actionRaw.trim().split(/\s+/);
  if (parts.length === 0) return { base: '' };
  if (parts.length === 1) return { base: parts[0] };
  return { base: parts[0], param: parts.slice(1).join(' ') };
}

function executeAction(parsed: ParsedAction, state: GameState) {
  switch (parsed.base) {
    case 'buyClickPower':
      gameStore.buyClickPower();
      return;
    case 'buyGenerator':
      if (parsed.param) gameStore.buyGenerador(parsed.param);
      return;
    case 'buySkill':
      if (parsed.param) gameStore.buySkill(parsed.param);
      return;
    case 'buySingularityUpgrade':
      if (parsed.param) gameStore.buySingularityUpgrade(parsed.param);
      return;
    case 'prestige':
      gameStore.prestige();
      return;
    case 'transcend_if':
      // La condición del protocolo ya es true; delegamos a una función protegida.
      (gameStore as any).transcendIfProtocol?.();
      return;
    default:
      throw new Error('Acción desconocida');
  }
}

const MAX_PROTOCOL_ACTIONS_PER_TICK = 10;

export function runProtocols(state: GameState) {
  const proto = (state as any).protocolos as any;
  if (!proto || !proto.protocolos_desbloqueados) return;
  const list: ProtocoloItem[] = proto.lista_protocolos || [];
  let executed = 0;
  const now = Date.now();
  for (const p of list) {
    if (!p.activo) continue;
    if (executed >= MAX_PROTOCOL_ACTIONS_PER_TICK) {
      // Marcar aviso de límite excedido en los restantes activos
      p.ultimo_error = 'Límite de acciones por tick alcanzado';
      continue;
    }
    const { result, error, ast } = evaluateConditionDetailed(p.condicion, state, (p as any)._cachedAst, (p as any)._cachedCondStr);
    p.timestamp_ultima_evaluacion = now;
    p.ultima_evaluacion_ok = result;
    p.ultimo_error = error || null;
    if (!error && ast && p._cachedCondStr !== p.condicion) {
      p._cachedAst = ast;
      p._cachedCondStr = p.condicion;
    }
    if (error) continue;
    if (result) {
      try {
        const pa = parseAction(p.accion);
        executeAction(pa, state);
        executed++;
        p.timestamp_ultima_ejecucion = now;
      } catch (e:any) {
        p.ultimo_error = e?.message || 'Error acción';
      }
    }
  }
}
