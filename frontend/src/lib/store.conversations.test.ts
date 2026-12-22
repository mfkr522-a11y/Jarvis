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

describe('renameConversation', () => {
  it('persists renamed titles', async () => {
    const { useAppStore } = await import('./store');
    const conversationId = useAppStore.getState().createConversation();

    useAppStore.getState().renameConversation(conversationId, 'Weekend plans');

    expect(useAppStore.getState().conversations[0].title).toBe('Weekend plans');
    vi.resetModules();
    const { useAppStore: reloadedStore } = await import('./store');
    reloadedStore.getState().loadConversations();
    expect(reloadedStore.getState().conversations[0].title).toBe('Weekend plans');
  });

  it('does not replace a title changed while automatic naming was pending', async () => {
    const { useAppStore } = await import('./store');
    const conversationId = useAppStore.getState().createConversation();

    useAppStore.getState().renameConversation(conversationId, 'First message');
    useAppStore
      .getState()
      .renameConversation(conversationId, 'Suggested topic', 'First message');
    useAppStore
      .getState()
      .renameConversation(conversationId, 'Late suggestion', 'First message');

    expect(useAppStore.getState().conversations[0].title).toBe('Suggested topic');
  });
});
