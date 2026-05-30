import { defineStore } from 'pinia';
import { ref } from 'vue';

/**
 * Message shape:
 *   { role: 'user'|'assistant', content: string, sources?: Source[] }
 *
 * Source shape:
 *   { text: string, filename: string, score: number }
 */
export const useChatStore = defineStore('chat', () => {
  const messages  = ref([]);
  const streaming = ref(false);
  const error     = ref('');

  async function ask(question) {
    if (!question.trim()) return;

    error.value = '';

    // Immediately add the user message and a placeholder assistant message
    messages.value.push({ role: 'user', content: question });
    const assistant = { role: 'assistant', content: '', sources: [] };
    messages.value.push(assistant);

    streaming.value = true;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Chat request failed');
      }

      // Parse the SSE stream manually
      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer    = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE events are separated by double newlines
        const events = buffer.split('\n\n');
        buffer = events.pop(); // keep any incomplete trailing event

        for (const raw of events) {
          if (!raw.startsWith('data: ')) continue;
          const event = JSON.parse(raw.slice(6));

          if (event.type === 'sources') {
            assistant.sources = event.content;
          } else if (event.type === 'token') {
            assistant.content += event.content;
          } else if (event.type === 'error') {
            assistant.content = `Error: ${event.content}`;
          }
        }
      }
    } catch (err) {
      assistant.content = `Error: ${err.message}`;
      error.value = err.message;
    } finally {
      streaming.value = false;
    }
  }

  function clear() {
    messages.value = [];
    error.value    = '';
  }

  return { messages, streaming, error, ask, clear };
});
