/**
 * Backward-compatible boolean prerequisite parser and evaluator.
 *
 * Supports:
 * - Implicit comma-separated AND lists (e.g. ["Alpha", "Beta"] or "Alpha, Beta")
 * - Explicit uppercase keyword operators: AND, OR, NOT
 * - Symbol operators: & / && (AND), | / || (OR), ! (NOT), parentheses (...)
 * - Precedence: NOT > AND > OR
 *
 * Lowercase words inside entry titles (e.g. "Fire and Ice", "Do Not Trust")
 * remain intact as single terms.
 */

export type PrereqNode =
  | { type: 'term'; value: string }
  | { type: 'not'; child: PrereqNode }
  | { type: 'and'; left: PrereqNode; right: PrereqNode }
  | { type: 'or'; left: PrereqNode; right: PrereqNode };

type Token =
  | { kind: 'lparen' }
  | { kind: 'rparen' }
  | { kind: 'and'; explicit: boolean }
  | { kind: 'or' }
  | { kind: 'not' }
  | { kind: 'term'; value: string };

export interface ParsedPrereqExpression {
  ast: PrereqNode | null;
  error?: string;
}

export interface PrereqEvaluationResult {
  met: boolean;
  missing: string[];
  forbidden: string[];
  /** Human-readable explanation when OR / NOT operators are used. */
  summary?: string;
  /** Any prerequisite expressions that failed syntax parsing and fell back to literal matching. */
  parseErrors?: string[];
}

const MAX_PREREQ_DEPTH = 32;
const PREREQ_PARSE_CACHE_LIMIT = 2000;
const PREREQ_CACHE_MAX_KEY_LENGTH = 512;

function pushTermChunk(chunk: string, out: Token[]): void {
  const trimmed = chunk.trim();
  if (!trimmed) return;

  // Local non-shared regex avoids mutable lastIndex state across calls.
  const keywordRe = /(?:^|\s)(AND|OR|NOT)(?=\s|$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = keywordRe.exec(trimmed)) !== null) {
    const keyword = match[1];
    const keywordStart = match.index + match[0].indexOf(keyword);
    const before = trimmed.slice(lastIndex, keywordStart).trim();
    if (before) {
      out.push({ kind: 'term', value: before });
    }
    if (keyword === 'AND') out.push({ kind: 'and', explicit: true });
    else if (keyword === 'OR') out.push({ kind: 'or' });
    else out.push({ kind: 'not' });
    lastIndex = keywordStart + keyword.length;
  }
  const rest = trimmed.slice(lastIndex).trim();
  if (rest) {
    out.push({ kind: 'term', value: rest });
  }
}

export function tokenizePrerequisiteExpression(raw: string): Token[] {
  const tokens: Token[] = [];
  let buf = '';

  const flush = () => {
    if (buf) {
      pushTermChunk(buf, tokens);
      buf = '';
    }
  };

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch === '(') {
      flush();
      tokens.push({ kind: 'lparen' });
    } else if (ch === ')') {
      flush();
      tokens.push({ kind: 'rparen' });
    } else if (ch === ',') {
      flush();
      tokens.push({ kind: 'and', explicit: false });
    } else if (ch === '|') {
      flush();
      if (raw[i + 1] === '|') i += 1;
      tokens.push({ kind: 'or' });
    } else if (ch === '&') {
      const isDouble = raw[i + 1] === '&';
      const prevCh = i > 0 ? raw[i - 1] : ' ';
      const nextCh = i + 1 < raw.length ? raw[i + 1] : ' ';
      const isIntraword = !isDouble && /\w/.test(prevCh) && /\w/.test(nextCh);
      if (isIntraword) {
        buf += ch;
      } else {
        flush();
        if (isDouble) i += 1;
        tokens.push({ kind: 'and', explicit: true });
      }
    } else if (ch === '!') {
      flush();
      tokens.push({ kind: 'not' });
    } else {
      buf += ch;
    }
  }
  flush();
  return tokens;
}

export function hasBooleanOperatorsInString(raw: string): boolean {
  const tokens = tokenizePrerequisiteExpression(raw);
  return tokens.some(
    (t) =>
      t.kind === 'or' ||
      t.kind === 'not' ||
      t.kind === 'lparen' ||
      t.kind === 'rparen' ||
      (t.kind === 'and' && t.explicit)
  );
}

export function hasBooleanOperators(requires?: string[]): boolean {
  if (!requires || requires.length === 0) return false;
  return requires.some((entry) => hasBooleanOperatorsInString(entry));
}

export function parsePrerequisiteExpression(raw: string): ParsedPrereqExpression {
  const trimmed = raw.trim();
  if (!trimmed) return { ast: null };
  const tokens = tokenizePrerequisiteExpression(trimmed);
  if (tokens.length === 0) return { ast: null };

  let pos = 0;
  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token | undefined => tokens[pos++];

  const parseOr = (depth: number): PrereqNode | string => {
    if (depth > MAX_PREREQ_DEPTH) {
      return `Prerequisite expression exceeds maximum nesting depth (${MAX_PREREQ_DEPTH}).`;
    }
    let left = parseAnd(depth);
    if (typeof left === 'string') return left;
    while (peek()?.kind === 'or') {
      consume();
      const right = parseAnd(depth);
      if (typeof right === 'string') return right;
      left = { type: 'or', left, right };
    }
    return left;
  };

  const parseAnd = (depth: number): PrereqNode | string => {
    if (depth > MAX_PREREQ_DEPTH) {
      return `Prerequisite expression exceeds maximum nesting depth (${MAX_PREREQ_DEPTH}).`;
    }
    let left = parseUnary(depth);
    if (typeof left === 'string') return left;
    while (peek()?.kind === 'and') {
      consume();
      const right = parseUnary(depth);
      if (typeof right === 'string') return right;
      left = { type: 'and', left, right };
    }
    return left;
  };

  const parseUnary = (depth: number): PrereqNode | string => {
    if (depth > MAX_PREREQ_DEPTH) {
      return `Prerequisite expression exceeds maximum nesting depth (${MAX_PREREQ_DEPTH}).`;
    }
    const token = peek();
    if (!token) return 'Unexpected end of prerequisite expression.';
    if (token.kind === 'not') {
      consume();
      const child = parseUnary(depth + 1);
      if (typeof child === 'string') return child;
      return { type: 'not', child };
    }
    if (token.kind === 'lparen') {
      consume();
      if (peek()?.kind === 'rparen') {
        return 'Empty parentheses () in prerequisite expression.';
      }
      const inner = parseOr(depth + 1);
      if (typeof inner === 'string') return inner;
      if (peek()?.kind !== 'rparen') {
        return 'Unclosed parenthesis "(" in prerequisite expression.';
      }
      consume();
      return inner;
    }
    if (token.kind === 'term') {
      consume();
      return { type: 'term', value: token.value };
    }
    if (token.kind === 'rparen') {
      return 'Unexpected closing parenthesis ")" in prerequisite expression.';
    }
    return 'Expected a prerequisite name or "(" before operator.';
  };

  const result = parseOr(0);
  if (typeof result === 'string') {
    return { ast: null, error: result };
  }
  if (pos < tokens.length) {
    const extra = tokens[pos];
    return {
      ast: null,
      error:
        extra.kind === 'rparen'
          ? 'Unmatched closing parenthesis ")" in prerequisite expression.'
          : 'Unexpected token in prerequisite expression; join terms with AND, OR, or comma.',
    };
  }
  return { ast: result };
}

export function validatePrerequisiteInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = parsePrerequisiteExpression(trimmed);
  return parsed.error ?? null;
}

function collectOrBranches(node: PrereqNode, out: PrereqNode[]): void {
  if (node.type === 'or') {
    collectOrBranches(node.left, out);
    collectOrBranches(node.right, out);
    return;
  }
  out.push(node);
}

export function formatPrereqNode(node: PrereqNode): string {
  switch (node.type) {
    case 'term':
      return node.value;
    case 'not':
      return node.child.type === 'term'
        ? `NOT ${node.child.value}`
        : `NOT (${formatPrereqNode(node.child)})`;
    case 'and':
      return `${formatMaybeParen(node.left, 'or')} AND ${formatMaybeParen(node.right, 'or')}`;
    case 'or': {
      const branches: PrereqNode[] = [];
      collectOrBranches(node, branches);
      return branches.map((b) => formatPrereqNode(b)).join(' OR ');
    }
  }
}

function formatMaybeParen(node: PrereqNode, wrapType: 'and' | 'or'): string {
  const text = formatPrereqNode(node);
  return node.type === wrapType ? `(${text})` : text;
}

function evaluateNode(
  node: PrereqNode,
  hasToken: (raw: string) => boolean
): { met: boolean; missing: string[]; forbidden: string[] } {
  switch (node.type) {
    case 'term': {
      const ok = hasToken(node.value);
      return ok
        ? { met: true, missing: [], forbidden: [] }
        : { met: false, missing: [node.value], forbidden: [] };
    }
    case 'not': {
      // Collapse double negation so NOT NOT X reports X cleanly instead of "exclude NOT X".
      if (node.child.type === 'not') {
        return evaluateNode(node.child.child, hasToken);
      }
      if (node.child.type === 'term') {
        const present = hasToken(node.child.value);
        return present
          ? { met: false, missing: [], forbidden: [node.child.value] }
          : { met: true, missing: [], forbidden: [] };
      }
      const inner = evaluateNode(node.child, hasToken);
      return inner.met
        ? { met: false, missing: [], forbidden: [formatPrereqNode(node.child)] }
        : { met: true, missing: [], forbidden: [] };
    }
    case 'and': {
      const left = evaluateNode(node.left, hasToken);
      const right = evaluateNode(node.right, hasToken);
      return {
        met: left.met && right.met,
        missing: [...left.missing, ...right.missing],
        forbidden: [...left.forbidden, ...right.forbidden],
      };
    }
    case 'or': {
      const left = evaluateNode(node.left, hasToken);
      const right = evaluateNode(node.right, hasToken);
      if (left.met || right.met) {
        return { met: true, missing: [], forbidden: [] };
      }
      return {
        met: false,
        missing: [`(${formatPrereqNode(node)})`],
        forbidden: [],
      };
    }
  }
}

const prereqParseCache = new Map<
  string,
  { usesBoolean: boolean; parsed: ReturnType<typeof parsePrerequisiteExpression> }
>();

function getCachedParsedPrereq(trimmed: string) {
  if (trimmed.length > PREREQ_CACHE_MAX_KEY_LENGTH) {
    return {
      usesBoolean: hasBooleanOperatorsInString(trimmed),
      parsed: parsePrerequisiteExpression(trimmed),
    };
  }
  const hit = prereqParseCache.get(trimmed);
  if (hit) {
    // Refresh recency for true LRU eviction.
    prereqParseCache.delete(trimmed);
    prereqParseCache.set(trimmed, hit);
    return hit;
  }
  const entry = {
    usesBoolean: hasBooleanOperatorsInString(trimmed),
    parsed: parsePrerequisiteExpression(trimmed),
  };
  if (prereqParseCache.size >= PREREQ_PARSE_CACHE_LIMIT) {
    const firstKey = prereqParseCache.keys().next().value;
    if (firstKey !== undefined) prereqParseCache.delete(firstKey);
  }
  prereqParseCache.set(trimmed, entry);
  return entry;
}

export function evaluatePrerequisiteList(
  requires: string[] | undefined,
  hasToken: (raw: string) => boolean
): PrereqEvaluationResult {
  const reqs = requires ?? [];
  if (reqs.length === 0) {
    return { met: true, missing: [], forbidden: [] };
  }

  let met = true;
  const missing: string[] = [];
  const forbidden: string[] = [];
  const parseErrors: string[] = [];
  let usesBoolean = false;

  for (const entry of reqs) {
    const trimmed = entry.trim();
    if (!trimmed) continue;
    const cached = getCachedParsedPrereq(trimmed);
    if (cached.usesBoolean) usesBoolean = true;
    if (!cached.parsed.ast) {
      if (cached.parsed.error) {
        parseErrors.push(`${trimmed}: ${cached.parsed.error}`);
      }
      // Fallback: treat unparseable free-text as a literal token match
      if (!hasToken(trimmed)) {
        met = false;
        missing.push(trimmed);
      }
      continue;
    }
    const res = evaluateNode(cached.parsed.ast, hasToken);
    if (!res.met) {
      met = false;
      missing.push(...res.missing);
      forbidden.push(...res.forbidden);
    }
  }

  const dedupe = (list: string[]) => Array.from(new Set(list));
  const uniqueMissing = dedupe(missing);
  const uniqueForbidden = dedupe(forbidden);

  if (!met && (usesBoolean || uniqueForbidden.length > 0)) {
    const parts: string[] = [];
    if (uniqueMissing.length > 0) {
      parts.push(`missing ${uniqueMissing.join(', ')}`);
    }
    if (uniqueForbidden.length > 0) {
      parts.push(`exclude ${uniqueForbidden.join(', ')}`);
    }
    return {
      met: false,
      missing: uniqueMissing,
      forbidden: uniqueForbidden,
      summary: parts.join(' · '),
      ...(parseErrors.length > 0 ? { parseErrors } : {}),
    };
  }

  return {
    met,
    missing: uniqueMissing,
    forbidden: uniqueForbidden,
    ...(parseErrors.length > 0 ? { parseErrors } : {}),
  };
}

/**
 * Formats a failure message suitable for aria-labels, notices, and card readouts.
 */
export function formatRequirementFailure(check: {
  missing: string[];
  forbidden?: string[];
  summary?: string;
}): string {
  if (check.summary) return check.summary;
  const parts: string[] = [];
  if (check.missing.length > 0) parts.push(`missing ${check.missing.join(', ')}`);
  if (check.forbidden && check.forbidden.length > 0) {
    parts.push(`exclude ${check.forbidden.join(', ')}`);
  }
  return parts.join(' · ');
}

/**
 * Formats the blocked toast message when a user tries to select a locked card.
 */
export function formatBlockedReason(check: {
  missing: string[];
  forbidden?: string[];
  summary?: string;
}): string {
  if (check.forbidden && check.forbidden.length > 0 && check.missing.length === 0) {
    return `Blocked — exclude ${check.forbidden.join(', ')}`;
  }
  if (check.forbidden && check.forbidden.length > 0) {
    return `Requires ${check.missing.join(', ')} (exclude ${check.forbidden.join(', ')})`;
  }
  return `Requires ${check.missing.join(', ')}`;
}

/**
 * Rewrites every term leaf inside a prerequisite expression (including
 * comma-separated implicit AND lists) while keeping operators and parens intact.
 */
export function rewritePrerequisiteExpression(
  raw: string,
  mapTerm: (term: string) => string
): string {
  if (!raw.trim()) return raw;
  const tokens = tokenizePrerequisiteExpression(raw);
  if (tokens.length === 0) return raw;
  if (tokens.length === 1 && tokens[0].kind === 'term') {
    return mapTerm(raw);
  }
  const parts: string[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const t = tokens[i];
    if (t.kind === 'lparen') parts.push('(');
    else if (t.kind === 'rparen') parts.push(')');
    else if (t.kind === 'not') parts.push('NOT ');
    else if (t.kind === 'and') parts.push(t.explicit ? ' AND ' : ', ');
    else if (t.kind === 'or') parts.push(' OR ');
    else parts.push(mapTerm(t.value));
  }
  return parts
    .join('')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/\s+,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
