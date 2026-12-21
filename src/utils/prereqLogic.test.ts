import { describe, expect, it } from 'vitest';
import {
  evaluatePrerequisiteList,
  formatBlockedReason,
  hasBooleanOperatorsInString,
  parsePrerequisiteExpression,
  rewritePrerequisiteExpression,
  validatePrerequisiteInput,
} from './prereqLogic';
import { parsePrerequisitesInput } from './cyoaEngine';

const makeMatcher = (owned: string[]) => {
  const set = new Set(owned.map((s) => s.trim().toLowerCase()));
  return (token: string) => set.has(token.trim().toLowerCase());
};

describe('prereqLogic', () => {
  it('evaluates implicit AND arrays and comma-separated expressions', () => {
    expect(evaluatePrerequisiteList(['Alpha', 'Beta'], makeMatcher(['Alpha', 'Beta'])).met).toBe(true);
    const missing = evaluatePrerequisiteList(['Alpha', 'Beta'], makeMatcher(['Alpha']));
    expect(missing.met).toBe(false);
    expect(missing.missing).toEqual(['Beta']);

    const comma = evaluatePrerequisiteList(['Alpha, Beta'], makeMatcher(['Alpha']));
    expect(comma.met).toBe(false);
    expect(comma.missing).toEqual(['Beta']);
  });

  it('evaluates OR and | operators', () => {
    expect(evaluatePrerequisiteList(['Alpha OR Beta'], makeMatcher(['Beta'])).met).toBe(true);
    expect(evaluatePrerequisiteList(['Alpha | Beta'], makeMatcher(['Alpha'])).met).toBe(true);
    const fail = evaluatePrerequisiteList(['Alpha OR Beta'], makeMatcher(['Gamma']));
    expect(fail.met).toBe(false);
    expect(fail.missing).toEqual(['(Alpha OR Beta)']);
  });

  it('evaluates NOT and ! exclusions and formats blocked reason', () => {
    expect(evaluatePrerequisiteList(['NOT Cursed'], makeMatcher([])).met).toBe(true);
    const blocked = evaluatePrerequisiteList(['!Cursed'], makeMatcher(['Cursed']));
    expect(blocked.met).toBe(false);
    expect(blocked.missing).toEqual([]);
    expect(blocked.forbidden).toEqual(['Cursed']);
    expect(formatBlockedReason(blocked)).toBe('Blocked — exclude Cursed');
  });

  it('respects precedence NOT > AND > OR and nested parentheses', () => {
    const expr = ['(Noble OR Merchant) AND NOT Outlaw'];
    expect(evaluatePrerequisiteList(expr, makeMatcher(['Noble'])).met).toBe(true);
    expect(evaluatePrerequisiteList(expr, makeMatcher(['Merchant'])).met).toBe(true);
    expect(evaluatePrerequisiteList(expr, makeMatcher(['Noble', 'Outlaw'])).met).toBe(false);
    expect(evaluatePrerequisiteList(expr, makeMatcher(['Peasant'])).met).toBe(false);
  });

  it('preserves lowercase and/or/not words inside titles', () => {
    const expr = ['Fire and Ice OR Do Not Trust'];
    expect(evaluatePrerequisiteList(expr, makeMatcher(['Fire and Ice'])).met).toBe(true);
    expect(evaluatePrerequisiteList(expr, makeMatcher(['Do Not Trust'])).met).toBe(true);
    expect(evaluatePrerequisiteList(expr, makeMatcher(['Fire'])).met).toBe(false);
  });

  it('validates malformed expressions cleanly', () => {
    expect(validatePrerequisiteInput('')).toBeNull();
    expect(validatePrerequisiteInput('(A OR B) AND NOT C')).toBeNull();
    expect(validatePrerequisiteInput('(A OR B')).toContain('Unclosed');
    expect(validatePrerequisiteInput('A OR )')).toBeTruthy();
    expect(validatePrerequisiteInput('()')).toContain('Empty');
    expect(parsePrerequisiteExpression('AND A').error).toBeTruthy();
  });

  it('rewrites term leaves inside boolean expressions without breaking operators', () => {
    const out = rewritePrerequisiteExpression(
      '(Alpha OR Beta) AND NOT Gamma',
      (term) => (term === 'Alpha' ? 'opt-alpha' : term === 'Gamma' ? 'opt-gamma' : term)
    );
    expect(out).toBe('(opt-alpha OR Beta) AND NOT opt-gamma');
  });

  it('keeps boolean expressions intact in parsePrerequisitesInput', () => {
    expect(parsePrerequisitesInput('Alpha, Beta')).toEqual(['Alpha', 'Beta']);
    expect(hasBooleanOperatorsInString('(Alpha, Beta) | Gamma')).toBe(true);
    expect(parsePrerequisitesInput('(Alpha, Beta) | Gamma')).toEqual(['(Alpha, Beta) | Gamma']);
  });
});
