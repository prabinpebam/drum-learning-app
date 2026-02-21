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

  // Code block copy buttons (event delegation — survives re-renders)
  document.getElementById('chat-messages')?.addEventListener('click', (e) => {
    const copyBtn = (e.target as HTMLElement).closest('[data-copy-code]') as HTMLElement;
    if (!copyBtn) return;
    const codeId = copyBtn.dataset.copyCode;
    const codeEl = codeId ? document.getElementById(codeId) : null;
    if (!codeEl) return;
    navigator.clipboard.writeText(codeEl.textContent || '').then(() => {
      const icon = copyBtn.querySelector('i');
      if (icon) {
        icon.className = 'fas fa-check';
        setTimeout(() => { icon.className = 'fas fa-copy'; }, 2000);
      }
    });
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
        <div class="lessons__message-content">${m.role === 'user' ? formatUserContent(m.content) : renderMarkdown(m.content)}</div>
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
  const sendBtn = document.getElementById('send-btn') as HTMLButtonElement | null;
  if (sendBtn) sendBtn.disabled = true;

  const messagesEl = document.getElementById('chat-messages');
  if (messagesEl) {
    const streamDiv = document.createElement('div');
    streamDiv.className = 'lessons__message lessons__message--assistant';
    streamDiv.id = 'streaming-message';
    streamDiv.innerHTML = `
      <div class="lessons__message-avatar"><i class="fas fa-robot"></i></div>
      <div class="lessons__message-content lessons__streaming"><div class="chat-typing"><span class="chat-typing__dot"></span><span class="chat-typing__dot"></span><span class="chat-typing__dot"></span></div></div>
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
      streamEl.classList.add('lessons__streaming');
      streamEl.innerHTML = renderMarkdown(streamedContent);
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
  if (sendBtn) sendBtn.disabled = false;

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

  // Re-focus textarea after send completes
  (document.getElementById('chat-input') as HTMLTextAreaElement | null)?.focus();
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInline(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code class="chat-inline-code">$1</code>');
}

function formatUserContent(content: string): string {
  return escapeHtml(content).replace(/\n/g, '<br>');
}

let codeBlockCounter = 0;

function renderMarkdown(content: string): string {
  const lines = content.split('\n');
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    const fenceMatch = line.match(/^```(\w*)/);
    if (fenceMatch) {
      const lang = escapeHtml(fenceMatch[1] || '');
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      const codeId = `code-${++codeBlockCounter}`;
      const langLabel = lang ? `<span class="chat-codeblock__lang">${lang}</span>` : '';
      out.push(
        `<div class="chat-codeblock">` +
          `<div class="chat-codeblock__header">${langLabel}<button class="chat-codeblock__copy" data-copy-code="${codeId}" title="Copy code"><i class="fas fa-copy"></i></button></div>` +
          `<pre><code id="${codeId}">${escapeHtml(codeLines.join('\n'))}</code></pre>` +
        `</div>`
      );
      continue;
    }

    // Horizontal rule
    if (/^(---|\*\*\*|___)\s*$/.test(line.trim())) {
      out.push('<hr>');
      i++;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,4})\s+(.+)/);
    if (headingMatch) {
      const level = Math.min(headingMatch[1].length + 1, 5); // # → h2, ## → h3, etc.
      out.push(`<h${level}>${formatInline(escapeHtml(headingMatch[2]))}</h${level}>`);
      i++;
      continue;
    }

    // Table (line with pipes)
    if (/^\|.*\|/.test(line.trim())) {
      const tableRows: string[][] = [];
      let hasSeparator = false;
      while (i < lines.length && /^\|.*\|/.test(lines[i].trim())) {
        const row = lines[i].trim()
          .replace(/^\|/, '').replace(/\|$/, '')
          .split('|').map((c) => c.trim());
        if (/^[\s:|-]+$/.test(lines[i].replace(/\|/g, ''))) {
          hasSeparator = true;
        } else {
          tableRows.push(row);
        }
        i++;
      }
      let tableHtml = '<table>';
      if (hasSeparator && tableRows.length > 0) {
        const headerRow = tableRows.shift()!;
        tableHtml += '<thead><tr>' + headerRow.map((c) => `<th>${formatInline(escapeHtml(c))}</th>`).join('') + '</tr></thead>';
      }
      tableHtml += '<tbody>' + tableRows.map((row) =>
        '<tr>' + row.map((c) => `<td>${formatInline(escapeHtml(c))}</td>`).join('') + '</tr>'
      ).join('') + '</tbody></table>';
      out.push(tableHtml);
      continue;
    }

    // Unordered list
    if (/^[\s]*[-*+]\s+/.test(line)) {
      const listItems: string[] = [];
      while (i < lines.length && /^[\s]*[-*+]\s+/.test(lines[i])) {
        listItems.push(lines[i].replace(/^[\s]*[-*+]\s+/, ''));
        i++;
      }
      out.push('<ul>' + listItems.map((item) => `<li>${formatInline(escapeHtml(item))}</li>`).join('') + '</ul>');
      continue;
    }

    // Ordered list
    if (/^[\s]*\d+[.)]\s+/.test(line)) {
      const listItems: string[] = [];
      while (i < lines.length && /^[\s]*\d+[.)]\s+/.test(lines[i])) {
        listItems.push(lines[i].replace(/^[\s]*\d+[.)]\s+/, ''));
        i++;
      }
      out.push('<ol>' + listItems.map((item) => `<li>${formatInline(escapeHtml(item))}</li>`).join('') + '</ol>');
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      out.push(`<blockquote>${formatInline(escapeHtml(quoteLines.join('\n')))}</blockquote>`);
      continue;
    }

    // Empty line
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Paragraph — collect consecutive non-empty, non-special lines
    const paraLines: string[] = [];
    while (i < lines.length && lines[i].trim() !== '' &&
           !lines[i].match(/^```/) &&
           !lines[i].match(/^#{1,4}\s/) &&
           !lines[i].match(/^\|.*\|/) &&
           !lines[i].match(/^[\s]*[-*+]\s+/) &&
           !lines[i].match(/^[\s]*\d+[.)]\s+/) &&
           !lines[i].match(/^>\s?/) &&
           !lines[i].match(/^(---|\*\*\*|___)\s*$/)) {
      paraLines.push(lines[i]);
      i++;
    }
    out.push(`<p>${formatInline(escapeHtml(paraLines.join('\n')))}</p>`);
  }

  return out.join('');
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
