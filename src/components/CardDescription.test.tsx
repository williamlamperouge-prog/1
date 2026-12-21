// @vitest-environment jsdom
import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { UiPreferencesProvider } from './UiPreferences';
import { SettingsMenu } from './SettingsMenu';
import { CardDescription } from './CardDescription';
import { InlineEditField } from './InlineEditField';
import { LORE_GLOSSARY } from '../data/powersAndSetting';

describe('CardDescription and Show Overflow setting', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('defaults Show Overflow to OFF and toggles clamping when checked in Settings', () => {
    render(
      <UiPreferencesProvider>
        <SettingsMenu onOpenIdList={() => undefined} onOpenIdEditor={() => undefined} />
        <CardDescription text="A short line of text." />
      </UiPreferencesProvider>
    );

    const content = screen.getByText('A short line of text.').closest('[data-clamped]') as HTMLElement;
    expect(content.getAttribute('data-clamped')).toBe('true');

    fireEvent.click(screen.getByLabelText('Open settings menu'));
    const toggle = screen.getByLabelText('Show Overflow') as HTMLInputElement;
    expect(toggle.checked).toBe(false);

    fireEvent.click(toggle);
    expect(toggle.checked).toBe(true);
    expect(content.getAttribute('data-clamped')).toBe('false');

    const stored = JSON.parse(localStorage.getItem('multiverse_codex_ui_prefs_v1') ?? '{}');
    expect(stored.showDescriptionOverflow).toBe(true);
  });

  it('shows Read More only when overflowing, toggles to Show Less, and does not open inline editor', () => {
    const longText = 'Paragraph one.\n\nParagraph two.\n\nParagraph three.\n\nParagraph four.';
    const origScroll = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollHeight');
    const origClient = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientHeight');

    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get() {
        return this.hasAttribute?.('data-clamped') ? 220 : 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get() {
        return this.hasAttribute?.('data-clamped') ? 92 : 0;
      },
    });

    try {
      render(
        <UiPreferencesProvider>
          <SettingsMenu onOpenIdList={() => undefined} onOpenIdEditor={() => undefined} />
          <InlineEditField
            testId="edit-description-card-1"
            value={longText}
            fieldLabel="Description"
            mode="textarea"
            block
            renderDisplay={() => <CardDescription text={longText} />}
            onCommit={() => undefined}
          />
        </UiPreferencesProvider>
      );

      const readMore = screen.getByRole('button', { name: 'Read More' });
      expect(readMore.getAttribute('aria-expanded')).toBe('false');

      fireEvent.doubleClick(readMore);
      expect(screen.queryByTestId('edit-description-card-1-input')).toBeNull();

      fireEvent.click(readMore);
      const showLess = screen.getByRole('button', { name: 'Show Less' });
      expect(showLess.getAttribute('aria-expanded')).toBe('true');

      const clampedBox = screen.getByText('Paragraph one.').closest('[data-clamped]') as HTMLElement;
      expect(clampedBox.getAttribute('data-clamped')).toBe('false');

      fireEvent.click(showLess);
      expect(screen.getByRole('button', { name: 'Read More' })).toBeTruthy();

      fireEvent.click(screen.getByLabelText('Open settings menu'));
      fireEvent.click(screen.getByLabelText('Show Overflow'));
      expect(screen.queryByRole('button', { name: 'Read More' })).toBeNull();
    } finally {
      if (origScroll) {
        Object.defineProperty(HTMLElement.prototype, 'scrollHeight', origScroll);
      } else {
        delete (HTMLElement.prototype as { scrollHeight?: number }).scrollHeight;
      }
      if (origClient) {
        Object.defineProperty(HTMLElement.prototype, 'clientHeight', origClient);
      } else {
        delete (HTMLElement.prototype as { clientHeight?: number }).clientHeight;
      }
    }
  });

  it('hides Read More when content fits within the collapsed cap', () => {
    const origScroll = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollHeight');
    const origClient = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientHeight');
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get() {
        return this.hasAttribute?.('data-clamped') ? 40 : 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get() {
        return this.hasAttribute?.('data-clamped') ? 92 : 0;
      },
    });
    try {
      render(
        <UiPreferencesProvider>
          <CardDescription text="Short description." />
        </UiPreferencesProvider>
      );
      expect(screen.queryByRole('button', { name: 'Read More' })).toBeNull();
    } finally {
      if (origScroll) {
        Object.defineProperty(HTMLElement.prototype, 'scrollHeight', origScroll);
      } else {
        delete (HTMLElement.prototype as { scrollHeight?: number }).scrollHeight;
      }
      if (origClient) {
        Object.defineProperty(HTMLElement.prototype, 'clientHeight', origClient);
      } else {
        delete (HTMLElement.prototype as { clientHeight?: number }).clientHeight;
      }
    }
  });

  it('renders rich Markdown safely while preserving lore glossary tooltips', () => {
    const glossaryTerm = LORE_GLOSSARY[0]?.term ?? 'Shard';
    const md = [
      `**Heroic** *trait* mentioning ${glossaryTerm}`,
      '',
      '- Bullet one',
      '- Bullet two',
      '',
      '1. Step one',
      '2. Step two',
      '',
      '> Quoted text with <script>alert(1)</script>',
    ].join('\n');

    const { container } = render(
      <UiPreferencesProvider>
        <CardDescription text={md} />
      </UiPreferencesProvider>
    );

    expect(container.querySelector('strong')?.textContent).toBe('Heroic');
    expect(container.querySelector('em')?.textContent).toBe('trait');
    expect(container.querySelectorAll('ul li').length).toBe(2);
    expect(container.querySelectorAll('ol li').length).toBe(2);
    expect(container.querySelector('blockquote')).toBeTruthy();
    expect(container.querySelector('script')).toBeNull();
    expect(screen.getByText(/<script>alert\(1\)<\/script>/)).toBeTruthy();

    if (LORE_GLOSSARY[0]) {
      const termButtons = screen.getAllByRole('button', {
        name: new RegExp(`${glossaryTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'),
      });
      expect(termButtons.length).toBeGreaterThan(0);
    }
  });
});
