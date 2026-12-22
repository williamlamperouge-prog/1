// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { UiPreferencesProvider } from './UiPreferences';
import { CardImagesProvider } from './CardImagesProvider';
import { CardImageSlot } from './CardImageSlot';
import { SettingsMenu } from './SettingsMenu';

describe('CardImageSlot & Show Card Images toggle', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows empty 5:3 slot in edit mode and hides it when Show Card Images is toggled off', async () => {
    render(
      <UiPreferencesProvider>
        <CardImagesProvider>
          <SettingsMenu onOpenIdList={() => undefined} onOpenIdEditor={() => undefined} />
          <CardImageSlot entryId="test-slot-1" title="Sample Card" />
        </CardImagesProvider>
      </UiPreferencesProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('card-image-empty-test-slot-1')).toBeTruthy();
    });

    fireEvent.click(screen.getByLabelText('Open settings menu'));
    const toggle = screen.getByLabelText('Show Card Images') as HTMLInputElement;
    expect(toggle.checked).toBe(true);

    fireEvent.click(toggle);
    expect(screen.queryByTestId('card-image-empty-test-slot-1')).toBeNull();
  });

  it('hides empty slot when Lock Card Editing is active', async () => {
    render(
      <UiPreferencesProvider>
        <CardImagesProvider>
          <SettingsMenu onOpenIdList={() => undefined} onOpenIdEditor={() => undefined} />
          <CardImageSlot entryId="test-slot-2" title="Locked Edit Card" />
        </CardImagesProvider>
      </UiPreferencesProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('card-image-empty-test-slot-2')).toBeTruthy();
    });
    fireEvent.click(screen.getByLabelText('Open settings menu'));
    fireEvent.click(screen.getByLabelText('Lock Card Editing'));
    expect(screen.queryByTestId('card-image-empty-test-slot-2')).toBeNull();
  });

  it('saves and removes a URL image through the shared 5:3 modal', async () => {
    render(
      <UiPreferencesProvider>
        <CardImagesProvider>
          <CardImageSlot entryId="test-slot-url" title="Starship Card" />
        </CardImagesProvider>
      </UiPreferencesProvider>
    );

    fireEvent.click(screen.getByTestId('card-image-empty-test-slot-url'));
    expect(await screen.findByTestId('card-image-modal')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Image URL/i }));
    fireEvent.change(screen.getByTestId('card-image-url-input'), {
      target: { value: 'https://example.com/starship.jpg' },
    });
    fireEvent.click(screen.getByTestId('card-image-save-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('card-image-slot-test-slot-url')).toBeTruthy();
    });

    const img = screen.getByAltText('Starship Card') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('https://example.com/starship.jpg');

    fireEvent.click(screen.getByLabelText('Remove image for Starship Card'));
    await waitFor(() => {
      expect(screen.getByTestId('card-image-empty-test-slot-url')).toBeTruthy();
    });
  });
});
