/**
 * AI Client — Azure OpenAI chat completions using the openai npm package.
 * Runs in main process, uses IPC to stream tokens to renderer.
 */

import { AzureOpenAI } from 'openai';
import type { UserSettings } from '../../src/types/settings';
import type { ChatMessage } from '../../src/types/lesson';

const DRUM_TEACHER_SYSTEM_PROMPT = `You are DrumFlow AI, a friendly and knowledgeable drum teacher assistant. You help beginner to intermediate drummers with:

- Creating personalized practice plans
- Explaining drum rudiments and techniques
- Suggesting exercises for specific skills
- Providing tips for practice efficiency
- Recommending songs appropriate for the student's level
- Answering questions about drumming theory and terminology

Keep responses concise, practical, and encouraging. Use clear formatting with bullet points and numbered lists when appropriate. When suggesting exercises, include BPM recommendations and difficulty ratings.`;

export interface StreamCallback {
  onToken: (token: string) => void;
  onDone: (fullResponse: string) => void;
  onError: (error: string) => void;
}

export async function chatCompletion(
  messages: ChatMessage[],
  settings: UserSettings,
  callbacks: StreamCallback,
): Promise<void> {
  const { azureOpenAI } = settings;

  if (!azureOpenAI?.endpoint || !azureOpenAI?.apiKey || !azureOpenAI?.deployment) {
    callbacks.onError('Azure OpenAI not configured. Go to Settings to add your API credentials.');
    return;
  }

  const apiVersion = azureOpenAI.apiVersion || '2024-04-01-preview';

  try {
    const client = new AzureOpenAI({
      endpoint: azureOpenAI.endpoint,
      apiKey: azureOpenAI.apiKey,
      deployment: azureOpenAI.deployment,
      apiVersion,
    });

    const apiMessages = [
      { role: 'system' as const, content: DRUM_TEACHER_SYSTEM_PROMPT },
      ...messages.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    ];

    const stream = await client.chat.completions.create({
      model: azureOpenAI.model || azureOpenAI.deployment,
      messages: apiMessages,
      stream: true,
      max_completion_tokens: 16384,
    });

    let fullResponse = '';

    for await (const chunk of stream) {
      const token = chunk.choices?.[0]?.delta?.content || '';
      if (token) {
        fullResponse += token;
        callbacks.onToken(token);
      }
    }

    callbacks.onDone(fullResponse);
  } catch (err) {
    const message = (err as Error).message || 'Unknown error';
    callbacks.onError(`Request failed: ${message}`);
  }
}
