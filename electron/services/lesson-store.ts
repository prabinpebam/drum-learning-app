/**
 * Lesson Store — Persists chat conversations using electron-store.
 */

import Store from 'electron-store';
import type { Conversation } from '../../src/types/lesson';

const storeOptions: Record<string, unknown> = {
  name: 'drum-learning-app-lessons',
  defaults: {
    conversations: [] as Conversation[],
  },
};

if (process.env.DRUMFLOW_TEST_DATA_DIR) {
  storeOptions.cwd = process.env.DRUMFLOW_TEST_DATA_DIR;
}

const store = new Store(storeOptions);

export function getConversations(): Conversation[] {
  return store.get('conversations', []) as Conversation[];
}

export function getConversation(id: string): Conversation | null {
  const conversations = getConversations();
  return conversations.find((c) => c.id === id) || null;
}

export function saveConversation(conversation: Conversation): { success: boolean } {
  const conversations = getConversations();
  const index = conversations.findIndex((c) => c.id === conversation.id);

  if (index >= 0) {
    conversations[index] = conversation;
  } else {
    conversations.push(conversation);
  }

  store.set('conversations', conversations);
  return { success: true };
}

export function deleteConversation(id: string): { success: boolean } {
  const conversations = getConversations();
  const filtered = conversations.filter((c) => c.id !== id);
  store.set('conversations', filtered);
  return { success: true };
}
