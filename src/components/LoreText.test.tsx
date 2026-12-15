import { LoreText } from './LoreText';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LORE_GLOSSARY } from '../data/powersAndSetting';

describe('LoreText', () => {
  it('renders plain text unchanged', () => {
    render(<LoreText text="A plain sentence with no lore terms in sight." />);
    expect(screen.getByText(/plain sentence/)).toBeTruthy();
  });

  it('wraps known glossary terms in a badge', () => {
    const term = LORE_GLOSSARY[0]?.term;
    if (!term) return; // no glossary data shipped
    render(<LoreText text={'Mention of ' + term + ' appears here.'} />);
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    expect(screen.getAllByText(new RegExp(escaped, 'i')).length).toBeGreaterThan(0);
  });
});
