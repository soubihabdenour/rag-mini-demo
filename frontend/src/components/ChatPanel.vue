<template>
  <div class="card shadow-sm h-100 d-flex flex-column">
    <div class="card-header d-flex align-items-center gap-2">
      <i class="bi bi-chat-dots text-primary"></i>
      <span class="fw-semibold">Ask a Question</span>
      <button v-if="store.messages.length" class="btn btn-sm btn-outline-secondary ms-auto py-0" @click="store.clear">
        <i class="bi bi-arrow-counterclockwise me-1"></i>Clear
      </button>
    </div>

    <!-- Message thread -->
    <div ref="threadEl" class="card-body overflow-auto flex-grow-1 d-flex flex-column gap-3" style="min-height: 0">
      <div v-if="!store.messages.length" class="text-center text-muted my-auto">
        <i class="bi bi-lightbulb fs-2 d-block mb-2 text-warning"></i>
        <p class="mb-0 small">Upload a document, then ask anything about it.</p>
      </div>

      <template v-for="(msg, i) in store.messages" :key="i">
        <!-- User bubble -->
        <div v-if="msg.role === 'user'" class="d-flex justify-content-end">
          <div class="px-3 py-2 rounded-3 bg-primary text-white small" style="max-width: 78%">
            {{ msg.content }}
          </div>
        </div>

        <!-- Assistant bubble -->
        <div v-else class="d-flex flex-column gap-2" style="max-width: 92%">
          <div class="px-3 py-2 rounded-3 bg-white border small" style="white-space: pre-wrap">
            <span v-if="!msg.content && store.streaming">
              <span class="spinner-grow spinner-grow-sm text-primary me-1"></span>Thinking…
            </span>
            <span v-else>{{ msg.content }}</span>
          </div>

          <!-- Source citations -->
          <div v-if="msg.sources && msg.sources.length" class="d-flex flex-wrap gap-1">
            <span
              v-for="(src, si) in msg.sources"
              :key="si"
              class="badge bg-light text-secondary border small"
              :title="src.text"
              style="font-size: 0.7rem; cursor: default"
            >
              <i class="bi bi-file-earmark-text me-1"></i>
              {{ src.filename }} · {{ (src.score * 100).toFixed(0) }}%
            </span>
          </div>
        </div>
      </template>
    </div>

    <!-- Input area -->
    <div class="card-footer bg-white border-top">
      <form class="d-flex gap-2" @submit.prevent="submit">
        <input
          v-model="question"
          type="text"
          class="form-control"
          placeholder="Ask something about your documents…"
          :disabled="store.streaming"
        />
        <button type="submit" class="btn btn-primary px-3" :disabled="store.streaming || !question.trim()">
          <i class="bi bi-send"></i>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue';
import { useChatStore } from '../stores/chat.js';

const store    = useChatStore();
const question = ref('');
const threadEl = ref(null);

async function submit() {
  const q = question.value.trim();
  if (!q) return;
  question.value = '';
  await store.ask(q);
}

// Auto-scroll to bottom on new messages / streaming tokens
watch(
  () => store.messages.map((m) => m.content).join(''),
  () => nextTick(() => {
    if (threadEl.value) threadEl.value.scrollTop = threadEl.value.scrollHeight;
  }),
);
</script>
