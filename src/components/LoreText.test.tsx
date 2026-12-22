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

  it('matches straight and curly apostrophe terms accurately', () => {
    render(<LoreText text={"Using a’dam and ji'e'toh alongside Rada’Han."} />);
    expect(screen.getByRole('button', { name: /a’dam/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /ji'e'toh/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Rada’Han/i })).toBeTruthy();
  });

  it('matches Unicode accented aliases and plural forms', () => {
    render(<LoreText text="A Zanpakutō wielded by Pokegirls and a damane." />);
    expect(screen.getByRole('button', { name: /Zanpakutō/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Pokegirls/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /damane/i })).toBeTruthy();
  });

  it('prefers longer phrases over shorter substrings', () => {
    render(<LoreText text="Drinking Juice of Sapho enhances focus." />);
    expect(screen.getByRole('button', { name: /Juice of Sapho/i })).toBeTruthy();
  });

  it('does not match terms embedded inside larger words', () => {
    render(<LoreText text="A horizon is not the apex threat." />);
    expect(screen.queryByRole('button', { name: /zion/i })).toBeNull();
  });
});
