import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_BUILD_STATE } from '../hooks/useBuildPersistence';
import { PowersView } from './PowersView';
import { UiPreferencesProvider } from './UiPreferences';

describe('PowersView custom OOP section recovery', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('displays Ponyplay Gear, Pony Mask, and Gags with only one Spider Gag when localStorage is empty', () => {
    render(
      <UiPreferencesProvider>
        <PowersView
          groups={[]}
          franchises={[]}
          state={DEFAULT_BUILD_STATE}
          onTogglePower={vi.fn()}
          onToggleCustomEntry={vi.fn()}
          onDeleteCustomEntry={vi.fn()}
          onUpdateOverride={vi.fn()}
          onClearOverride={vi.fn()}
        />
      </UiPreferencesProvider>
    );

    const ponyPanel = screen.getByTestId('oop-section-panel-custom-oop-sec-mxy1dzho-w9ls');
    expect(within(ponyPanel).getByText('Ponyplay Gear')).toBeTruthy();
    expect(within(ponyPanel).getByText('Pony Mask')).toBeTruthy();
    expect(within(ponyPanel).getByText('Bridle')).toBeTruthy();
    expect(within(ponyPanel).getByText('Blinders')).toBeTruthy();
    expect(within(ponyPanel).getByText('Plume')).toBeTruthy();
    expect(within(ponyPanel).getByText('Rein Attachments')).toBeTruthy();
    expect(within(ponyPanel).getByText('Carts & Carriages')).toBeTruthy();
    expect(within(ponyPanel).getByText('6 items')).toBeTruthy();

    const gagsPanel = screen.getByTestId('oop-section-panel-custom-oop-sec-mxy1fqhy-nzv7');
    expect(within(gagsPanel).getByText('Gags')).toBeTruthy();
    expect(within(gagsPanel).getAllByText('Spider Gag')).toHaveLength(1);
    expect(within(gagsPanel).getByText('7 items')).toBeTruthy();
  });
});
