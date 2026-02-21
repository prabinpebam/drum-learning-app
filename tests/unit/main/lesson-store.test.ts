import { describe, it, expect, vi } from 'vitest';

vi.mock('electron');

vi.mock('electron-store', () => {
  const backingStore: Record<string, unknown> = {};

  class MockStore {
    constructor(options?: { defaults?: Record<string, unknown> }) {
      if (options?.defaults) {
        for (const [key, value] of Object.entries(options.defaults)) {
          if (!(key in backingStore)) {
            backingStore[key] = value;
          }
        }
      }
    }

    get(key: string, defaultValue?: unknown): unknown {
      return key in backingStore ? backingStore[key] : defaultValue;
    }

    set(key: string, value: unknown): void {
      backingStore[key] = value;
    }

    delete(key: string): void {
      delete backingStore[key];
    }

    clear(): void {
      for (const k of Object.keys(backingStore)) {
        delete backingStore[k];
      }
    }

    has(key: string): boolean {
      return key in backingStore;
    }
  }

  return { default: MockStore };
});

import {
  getConversations,
  getConversation,
  saveConversation,
  deleteConversation,
} from '../../../electron/services/lesson-store';
import type { Conversation } from '../../../src/types/lesson';

const mockConversation: Conversation = {
  id: 'conv-1',
  title: 'Practice plan for beginner',
  messages: [
    { role: 'user', content: 'Create a practice plan', timestamp: '2026-02-21T10:00:00.000Z' },
    { role: 'assistant', content: 'Here is a plan...', timestamp: '2026-02-21T10:00:01.000Z' },
  ],
  createdAt: '2026-02-21T10:00:00.000Z',
  updatedAt: '2026-02-21T10:00:01.000Z',
};

describe('Lesson Store', () => {
  it('should return empty conversations initially', () => {
    const convos = getConversations();
    expect(convos).toEqual([]);
  });

  it('should save a conversation', () => {
    const result = saveConversation(mockConversation);
    expect(result.success).toBe(true);

    const convos = getConversations();
    expect(convos.length).toBe(1);
    expect(convos[0].title).toBe('Practice plan for beginner');
  });

  it('should get a conversation by ID', () => {
    const convo = getConversation('conv-1');
    expect(convo).not.toBeNull();
    expect(convo!.messages.length).toBe(2);
  });

  it('should return null for non-existent conversation', () => {
    const convo = getConversation('non-existent');
    expect(convo).toBeNull();
  });

  it('should update existing conversation', () => {
    const updated = {
      ...mockConversation,
      messages: [
        ...mockConversation.messages,
        { role: 'user' as const, content: 'Thanks!', timestamp: '2026-02-21T10:01:00.000Z' },
      ],
    };
    saveConversation(updated);

    const convo = getConversation('conv-1');
    expect(convo!.messages.length).toBe(3);
  });

  it('should delete a conversation', () => {
    deleteConversation('conv-1');
    const convos = getConversations();
    expect(convos.length).toBe(0);
  });
});
