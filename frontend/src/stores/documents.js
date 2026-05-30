import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useDocumentsStore = defineStore('documents', () => {
  const documents  = ref([]);  // [{ docId, filename, chunks }]
  const uploading  = ref(false);
  const statusMsg  = ref('');
  const error      = ref('');

  async function upload(file) {
    uploading.value = true;
    error.value     = '';
    statusMsg.value = 'Chunking and embedding…';

    try {
      const form = new FormData();
      form.append('file', file);

      const res = await fetch('/api/documents', { method: 'POST', body: form });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Upload failed');

      documents.value.push({ docId: data.docId, filename: data.filename, chunks: data.chunks });
      statusMsg.value = `Indexed ${data.chunks} chunks from "${data.filename}"`;
    } catch (err) {
      error.value     = err.message;
      statusMsg.value = '';
    } finally {
      uploading.value = false;
    }
  }

  async function remove(docId) {
    await fetch(`/api/documents/${docId}`, { method: 'DELETE' });
    documents.value = documents.value.filter((d) => d.docId !== docId);
  }

  async function fetchAll() {
    const res  = await fetch('/api/documents');
    const data = await res.json();
    documents.value = data.documents.map((d) => ({ ...d }));
  }

  return { documents, uploading, statusMsg, error, upload, remove, fetchAll };
});
