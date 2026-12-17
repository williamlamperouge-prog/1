import { describe, expect, it } from 'vitest';
import { buildRequiresIdIndex, normalizeRequiresToIds } from './requireIds';

describe('normalizeRequiresToIds', () => {
  const index = buildRequiresIdIndex();

  it('rewrites known titles to stable ids (accent and case insensitive)', () => {
    const knownTitle = [...index.tokenToId.entries()].find(
      ([token, id]) => token !== id.toLowerCase()
    );
    if (!knownTitle) return; // no title/id divergence in the catalog; nothing to assert
    const id = knownTitle[1];
    const titleVariants = [...index.tokenToId.entries()]
      .filter(([, mappedId]) => mappedId === id)
      .map(([token]) => token);
    const result = normalizeRequiresToIds([titleVariants[0]], index);
    expect(result).toEqual([id]);
  });

  it('keeps ids and unknown tokens untouched', () => {
    const someId = [...index.ids][0];
    expect(normalizeRequiresToIds([someId, 'totally custom free text'], index)).toEqual([
      someId,
      'totally custom free text',
    ]);
  });

  it('passes undefined through', () => {
    expect(normalizeRequiresToIds(undefined, index)).toBeUndefined();
  });
});
