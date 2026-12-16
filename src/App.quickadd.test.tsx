// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import App from './App';

describe('App quick-add persistence chain', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('{"ok":true}', { status: 200 })))
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('quick-add stores the custom choice in build state, localStorage, and the save POST', async () => {
    render(<App />);

    fireEvent.click(screen.getAllByLabelText(/Insert a choice (before|after) this card/)[0]);
    fireEvent.change(await screen.findByLabelText(/Title/), {
      target: { value: 'Persisted Choice' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Insert Choice' }));

    await waitFor(
      () => {
        const saveBodies = vi
          .mocked(fetch)
          .mock.calls.filter((call) => String(call[0]).includes('__codex-save'))
          .map((call) => JSON.parse(String(call[1]?.body)));
        const withChoice = saveBodies.filter((body) =>
          (body.customGroups ?? []).some((g: { options: { title: string }[] }) =>
            g.options.some((o) => o.title === 'Persisted Choice')
          )
        );
        expect(withChoice.length).toBeGreaterThan(0);
      },
      { timeout: 3000 }
    );

    await waitFor(
      () => {
        const saved = JSON.parse(localStorage.getItem('multiverse_codex_build_v1') ?? '{}');
        const savedTitles = (saved.customGroups ?? []).flatMap(
          (g: { options: { title: string }[] }) => g.options.map((o) => o.title)
        );
        expect(savedTitles).toContain('Persisted Choice');
      },
      { timeout: 2000 }
    );
  });
});
