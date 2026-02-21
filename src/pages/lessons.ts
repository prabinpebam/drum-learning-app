/**
 * Lessons Page — AI-powered drum lesson planner with chat interface.
 */

import type { Conversation, ChatMessage } from '../types/lesson';
import { chatSvg } from '../components/empty-states';
import { showToast } from '../components/toast';

let conversations: Conversation[] = [];
let activeConversation: Conversation | null = null;
let isStreaming = false;
let unsubChunk: (() => void) | null = null;

const SUGGESTED_PROMPTS = [
  'Create a 4-week practice plan for a beginner drummer',
  'What rudiments should I learn first?',
  'How do I improve my single stroke speed?',
  'Suggest songs for a beginner to play along with',
  'Explain paradiddle patterns and variations',
  'Tips for developing hand speed and endurance',
];

export function renderLessonsPage(container: HTMLElement): void {
  container.innerHTML = `
    <div class="lessons" data-testid="page-lessons">
      <!-- Sidebar: Conversation list -->
      <div class="lessons__sidebar">
        <button class="btn btn--primary lessons__new-btn" id="new-conversation">
          <i class="fas fa-plus"></i> New Chat
        </button>
        <div id="conversation-list" class="lessons__conv-list"></div>
      </div>

      <!-- Main: Chat area -->
      <div class="lessons__main">
        <div id="chat-messages" class="lessons__messages">
          <div class="lessons__welcome">
            <h2 class="lessons__welcome-title">
              <i class="fas fa-graduation-cap"></i> DrumFlow AI
            </h2>
            <p class="lessons__welcome-text">
              Your personal drum teacher. Ask me anything about drumming!
            </p>
            <div class="lessons__prompts" id="suggested-prompts">
              ${SUGGESTED_PROMPTS.map((p) => `
                <button class="lessons__prompt-btn" data-prompt="${escapeAttr(p)}">${p}</button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="lessons__input-area">
          <textarea id="chat-input" class="input lessons__textarea"
            placeholder="Ask DrumFlow AI..." rows="1"></textarea>
          <button class="btn btn--primary" id="send-btn">
            <i class="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  `;

  loadConversations();
  wireEvents();
}

function wireEvents(): void {
  // New conversation
  document.getElementById('new-conversation')?.addEventListener('click', () => {
    activeConversation = null;
    renderChat();
    renderConversationList();
  });

  // Send message
  document.getElementById('send-btn')?.addEventListener('click', sendMessage);
  const chatInput = document.getElementById('chat-input') as HTMLTextAreaElement | null;
  chatInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // Auto-grow textarea
  chatInput?.addEventListener('input', () => {
    autoGrowTextarea(chatInput);
  });

  // Suggested prompts
  document.getElementById('suggested-prompts')?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('[data-prompt]') as HTMLElement;
    if (btn) {
      const input = document.getElementById('chat-input') as HTMLTextAreaElement;
      if (input) {
        input.value = btn.dataset.prompt || '';
        sendMessage();
      }
    }
  });
}

async function loadConversations(): Promise<void> {
  conversations = await window.electronAPI.getConversations();
  renderConversationList();
}

function renderConversationList(): void {
  const list = document.getElementById('conversation-list');
  if (!list) return;

  if (conversations.length === 0) {
    list.innerHTML = `<div class="lessons__no-convos">${chatSvg()}<p>No conversations yet</p></div>`;
    return;
  }

  // Sort by most recent
  const sorted = [...conversations].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  list.innerHTML = sorted
    .map((c) => `
      <button class="lessons__conv-item ${activeConversation?.id === c.id ? 'lessons__conv-item--active' : ''}"
        data-conv-id="${c.id}">
        <span class="lessons__conv-title">${c.title}</span>
        <span class="lessons__conv-date">${formatRelativeDate(c.updatedAt)}</span>
        <button class="lessons__conv-delete" data-delete-id="${c.id}" aria-label="Delete conversation">
          <i class="fas fa-trash"></i>
        </button>
      </button>
    `)
    .join('');

  // Wire click handlers
  list.querySelectorAll('[data-conv-id]').forEach((item) => {
    item.addEventListener('click', async (e) => {
      // Don't switch if clicking delete
      if ((e.target as HTMLElement).closest('[data-delete-id]')) return;

      const id = (item as HTMLElement).dataset.convId;
      if (id) {
        activeConversation = await window.electronAPI.getConversation(id);
        renderChat();
        renderConversationList();
      }
    });
  });

  list.querySelectorAll('[data-delete-id]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = (btn as HTMLElement).dataset.deleteId;
      if (id) {
        await window.electronAPI.deleteConversation(id);
        if (activeConversation?.id === id) {
          activeConversation = null;
          renderChat();
        }
        await loadConversations();
      }
    });
  });
}

function renderChat(): void {
  const messages = document.getElementById('chat-messages');
  if (!messages) return;

  if (!activeConversation || activeConversation.messages.length === 0) {
    messages.innerHTML = `
      <div class="lessons__welcome">
        <h2 class="lessons__welcome-title">
          <i class="fas fa-graduation-cap"></i> DrumFlow AI
        </h2>
        <p class="lessons__welcome-text">
          Your personal drum teacher. Ask me anything about drumming!
        </p>
        <div class="lessons__prompts" id="suggested-prompts">
          ${SUGGESTED_PROMPTS.map((p) => `
            <button class="lessons__prompt-btn" data-prompt="${escapeAttr(p)}">${p}</button>
          `).join('')}
        </div>
      </div>
    `;

    // Re-wire suggested prompts
    document.getElementById('suggested-prompts')?.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('[data-prompt]') as HTMLElement;
      if (btn) {
        const input = document.getElementById('chat-input') as HTMLTextAreaElement;
        if (input) {
          input.value = btn.dataset.prompt || '';
          sendMessage();
        }
      }
    });
    return;
  }

  messages.innerHTML = activeConversation.messages
    .filter((m) => m.role !== 'system')
    .map((m) => `
      <div class="lessons__message lessons__message--${m.role}">
        <div class="lessons__message-avatar">
          <i class="fas fa-${m.role === 'user' ? 'user' : 'robot'}"></i>
        </div>
        <div class="lessons__message-content">${formatMessageContent(m.content)}</div>
      </div>
    `)
    .join('');

  // Scroll to bottom
  messages.scrollTop = messages.scrollHeight;
}

async function sendMessage(): Promise<void> {
  const input = document.getElementById('chat-input') as HTMLTextAreaElement;
  if (!input || !input.value.trim() || isStreaming) return;

  const userText = input.value.trim();
  input.value = '';
  input.style.height = '';
  autoGrowTextarea(input);

  // Create new conversation if needed
  if (!activeConversation) {
    activeConversation = {
      id: `conv-${Date.now()}`,
      title: userText.slice(0, 50) + (userText.length > 50 ? '...' : ''),
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  // Add user message
  const userMessage: ChatMessage = {
    role: 'user',
    content: userText,
    timestamp: new Date().toISOString(),
  };
  activeConversation.messages.push(userMessage);
  activeConversation.updatedAt = new Date().toISOString();

  renderChat();

  // Show streaming indicator
  isStreaming = true;
  const messagesEl = document.getElementById('chat-messages');
  if (messagesEl) {
    const streamDiv = document.createElement('div');
    streamDiv.className = 'lessons__message lessons__message--assistant';
    streamDiv.id = 'streaming-message';
    streamDiv.innerHTML = `
      <div class="lessons__message-avatar"><i class="fas fa-robot"></i></div>
      <div class="lessons__message-content lessons__streaming">Thinking...</div>
    `;
    messagesEl.appendChild(streamDiv);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  // Set up streaming listener
  let streamedContent = '';
  if (unsubChunk) unsubChunk();
  unsubChunk = window.electronAPI.onLessonChunk((token) => {
    streamedContent += token;
    const streamEl = document.querySelector('#streaming-message .lessons__message-content');
    if (streamEl) {
      streamEl.innerHTML = formatMessageContent(streamedContent);
      const messagesEl = document.getElementById('chat-messages');
      if (messagesEl) messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  });

  // Send to AI
  const result = await window.electronAPI.generateLesson(
    activeConversation.messages.filter((m) => m.role !== 'system'),
  );

  if (unsubChunk) {
    unsubChunk();
    unsubChunk = null;
  }

  isStreaming = false;

  // Show error toast if API call failed
  if (result.error) {
    showToast({
      message: 'Could not reach AI service. Check your API settings.',
      type: 'error',
      actionLabel: 'Retry',
      actionCallback: () => {
        // Remove the error assistant message and retry
        if (activeConversation) {
          activeConversation.messages.pop(); // remove error response
          sendMessage();
        }
      },
    });
  }

  // Add assistant response
  const assistantMessage: ChatMessage = {
    role: 'assistant',
    content: result.error || result.response || 'No response received.',
    timestamp: new Date().toISOString(),
  };
  activeConversation.messages.push(assistantMessage);
  activeConversation.updatedAt = new Date().toISOString();

  // Save conversation
  await window.electronAPI.saveConversation(activeConversation);
  await loadConversations();

  renderChat();
}

function formatMessageContent(content: string): string {
  // Basic markdown-like formatting
  return content
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
}

function escapeAttr(str: string): string {
  return str.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function autoGrowTextarea(textarea: HTMLTextAreaElement): void {
  textarea.style.height = 'auto';
  const maxHeight = 168; // ~7 lines
  textarea.style.height = Math.min(textarea.scrollHeight, maxHeight) + 'px';
}

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}
