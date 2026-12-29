import type { CyoaGroup, CyoaTag } from '../../types/cyoa';
import { hasBooleanOperatorsInString } from '../prereqLogic';
import { MAX_RANK_VALUE } from '../serialization';

export interface RequirementCheck {
  met: boolean;
  missing: string[];
  forbidden?: string[];
  summary?: string;
}

export function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}

export function parsePrerequisitesInput(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (hasBooleanOperatorsInString(trimmed)) {
    return [trimmed];
  }
  return trimmed
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseCpInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const costMatch = trimmed.match(/^cost\s*([+-]?\d+)\s*(?:cp)?$/i);
  if (costMatch) {
    const val = Number(costMatch[1]);
    return Number.isFinite(val) ? -Math.abs(Math.round(val)) : null;
  }
  const gainMatch = trimmed.match(/^gain\s*([+-]?\d+)\s*(?:cp)?$/i);
  if (gainMatch) {
    const val = Number(gainMatch[1]);
    return Number.isFinite(val) ? Math.abs(Math.round(val)) : null;
  }
  const cleaned = trimmed.replace(/\s*(?:cp|pts?)\s*$/i, '');
  if (!/^[+-]?\d+$/.test(cleaned)) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? Math.round(parsed) : null;
}

export function parseStartingCpInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s*(?:start\s*cp|cp|pts?)\s*$/i, '');
  if (!/^[+-]?\d+$/.test(cleaned)) return null;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return null;
  return Math.max(0, Math.round(parsed));
}


export const MAX_EDITABLE_RANK = Math.min(20, MAX_RANK_VALUE);

export function formatRankEditValue(maxRank?: number, rankLabels?: string[]): string {
  const rank = maxRank && maxRank > 1 ? maxRank : 1;
  const labels = (rankLabels ?? []).slice(0, rank);
  return [String(rank), ...labels].join('; ');
}

/**
 * Parses the double-click rank editor format "N; Label; ..." into an override
 * patch. Empty input resets to single-rank; invalid ranks return null.
 */
export function parseRankEditValue(
  value: string
): { maxRank: number; rankLabels: string[] } | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return { maxRank: 1, rankLabels: [] };
  }
  const parts = trimmed.split(';').map((part) => part.trim());
  const rank = Number(parts[0]);
  if (!Number.isInteger(rank) || rank < 1 || rank > MAX_EDITABLE_RANK) return null;
  const labels = parts.slice(1).filter((label) => label.length > 0);
  return { maxRank: rank, rankLabels: labels.slice(0, rank) };
}


export interface CompendiumFilters {
  searchQuery: string;
  selectedTag: CyoaTag | 'All';
  selectionFilter: 'all' | 'selected' | 'unlocked' | 'locked';
  chapterFilter: CyoaGroup['chapter'] | 'All';
  polarityFilter: 'all' | 'perks' | 'drawbacks' | 'drawbacks-meta';
}


export function formatCpDelta(cpDelta: number): string {
  const normalized = Object.is(cpDelta, -0) || cpDelta === 0 ? 0 : cpDelta;
  if (normalized < 0) return `Cost ${Math.abs(normalized)} CP`;
  if (normalized > 0) return `Gain +${normalized} CP`;
  return '0 CP';
}

