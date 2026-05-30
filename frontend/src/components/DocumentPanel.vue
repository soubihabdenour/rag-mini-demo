<template>
  <div class="card shadow-sm h-100">
    <div class="card-header d-flex align-items-center gap-2">
      <i class="bi bi-folder2-open text-primary"></i>
      <span class="fw-semibold">Documents</span>
      <span class="badge bg-secondary ms-auto">{{ store.documents.length }}</span>
    </div>

    <div class="card-body d-flex flex-column gap-3">
      <!-- Upload area -->
      <div
        class="upload-zone border border-2 border-dashed rounded p-4 text-center"
        :class="{ 'border-primary bg-primary bg-opacity-10': dragOver }"
        @dragover.prevent="dragOver = true"
        @dragleave="dragOver = false"
        @drop.prevent="onDrop"
        @click="fileInput.click()"
      >
        <i class="bi bi-cloud-upload fs-3 text-primary d-block mb-1"></i>
        <p class="mb-1 small fw-medium">Drop a .txt or .md file here</p>
        <p class="mb-0 text-muted" style="font-size: 0.75rem">or click to browse</p>
        <input ref="fileInput" type="file" accept=".txt,.md,.csv" class="d-none" @change="onFileChange" />
      </div>

      <!-- Status / error -->
      <div v-if="store.uploading" class="d-flex align-items-center gap-2 text-primary small">
        <div class="spinner-border spinner-border-sm"></div>
        {{ store.statusMsg }}
      </div>
      <div v-else-if="store.statusMsg" class="alert alert-success py-2 small mb-0">
        <i class="bi bi-check-circle me-1"></i>{{ store.statusMsg }}
      </div>
      <div v-if="store.error" class="alert alert-danger py-2 small mb-0">
        <i class="bi bi-exclamation-triangle me-1"></i>{{ store.error }}
      </div>

      <!-- Indexed docs list -->
      <ul v-if="store.documents.length" class="list-group list-group-flush">
        <li
          v-for="doc in store.documents"
          :key="doc.docId"
          class="list-group-item px-0 d-flex align-items-center gap-2"
        >
          <i class="bi bi-file-earmark-text text-muted"></i>
          <span class="small text-truncate flex-grow-1" :title="doc.filename">{{ doc.filename }}</span>
          <span class="badge bg-light text-secondary border small">{{ doc.chunks }} chunks</span>
          <button
            class="btn btn-sm btn-outline-danger py-0 px-1"
            title="Remove from index"
            @click="store.remove(doc.docId)"
          >
            <i class="bi bi-trash3"></i>
          </button>
        </li>
      </ul>

      <p v-else class="text-muted small text-center mb-0">No documents indexed yet.</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useDocumentsStore } from '../stores/documents.js';

const store    = useDocumentsStore();
const dragOver = ref(false);
const fileInput = ref(null);

function onFileChange(e) {
  const file = e.target.files[0];
  if (file) store.upload(file);
  e.target.value = '';
}

function onDrop(e) {
  dragOver.value = false;
  const file = e.dataTransfer.files[0];
  if (file) store.upload(file);
}
</script>

<style scoped>
.upload-zone { cursor: pointer; transition: background 0.15s; }
.upload-zone:hover { background: rgba(13, 110, 253, 0.05); }
</style>
