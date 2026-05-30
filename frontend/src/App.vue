<template>
  <div class="min-vh-100 d-flex flex-column">
    <!-- Navbar -->
    <nav class="navbar navbar-dark bg-primary shadow-sm">
      <div class="container-fluid">
        <span class="navbar-brand d-flex align-items-center gap-2">
          <i class="bi bi-layers-half fs-5"></i>
          RAG Mini Demo
        </span>
        <span class="text-white-50 small">Retrieval-Augmented Generation · powered by OpenAI</span>
      </div>
    </nav>

    <!-- Main layout -->
    <div class="container-fluid flex-grow-1 py-3 px-3 px-md-4" style="max-width: 1280px">
      <div class="row g-3 h-100" style="min-height: calc(100vh - 80px)">
        <!-- Left: document panel -->
        <div class="col-12 col-md-4 col-lg-3">
          <DocumentPanel />
        </div>
        <!-- Right: chat panel -->
        <div class="col-12 col-md-8 col-lg-9">
          <ChatPanel />
        </div>
      </div>
    </div>

    <footer class="text-center text-muted py-2" style="font-size: 0.72rem">
      In-memory vector store · cosine similarity · gpt-4o-mini streaming ·
      <a href="https://github.com/nanbaone" target="_blank" class="text-muted">github</a>
    </footer>
  </div>
</template>

<script setup>
import DocumentPanel from './components/DocumentPanel.vue';
import ChatPanel from './components/ChatPanel.vue';
</script>
