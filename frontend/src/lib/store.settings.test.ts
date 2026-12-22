import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

class MemoryStorage {
  private store = new Map<string, string>();

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

beforeEach(() => {
  vi.resetModules();
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage =
    new MemoryStorage();
});

afterEach(() => {
  (globalThis as unknown as { localStorage?: MemoryStorage }).localStorage =
    undefined;
});

describe('appearance settings', () => {
  it('persists the selected color theme across reloads', async () => {
    const { useAppStore } = await import('./store');
    useAppStore.getState().updateSettings({ colorTheme: 'forest' });

    vi.resetModules();
    const { useAppStore: reloadedStore } = await import('./store');

    expect(reloadedStore.getState().settings.colorTheme).toBe('forest');
  });
});
