import { Router } from 'express';
import multer from 'multer';
import crypto from 'node:crypto';
import { chunkText } from '../services/chunker.js';
import { embedBatch } from '../services/embedder.js';
import { vectorStore } from '../services/vectorStore.js';

const router = Router();

// Store files in memory — no disk writes needed for this demo
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
});

const ALLOWED_MIME = new Set(['text/plain', 'text/markdown', 'text/csv']);

// ── POST /api/documents ─────────────────────────────────────────────────────
// Upload a text file, chunk it, embed all chunks, store in vector store.
router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file attached. Send as multipart/form-data field "file".' });
    }

    if (!ALLOWED_MIME.has(req.file.mimetype)) {
      return res.status(400).json({ error: 'Only .txt, .md, and .csv files are supported.' });
    }

    const text = req.file.buffer.toString('utf-8').trim();
    if (!text) {
      return res.status(400).json({ error: 'File is empty.' });
    }

    const docId   = crypto.randomUUID();
    const filename = req.file.originalname;

    // 1. Chunk
    const rawChunks = chunkText(text, { chunkSize: 200, overlap: 30 });

    // 2. Embed all chunks in one batch API call
    const embeddings = await embedBatch(rawChunks);

    // 3. Store
    rawChunks.forEach((chunkText, i) => {
      vectorStore.add({
        id: `${docId}-${i}`,
        text: chunkText,
        embedding: embeddings[i],
        metadata: { docId, filename, chunkIndex: i },
      });
    });

    res.status(201).json({
      docId,
      filename,
      chunks: rawChunks.length,
      totalStored: vectorStore.size,
    });
  } catch (err) {
    console.error('[documents] Upload error:', err);
    res.status(500).json({ error: 'Failed to process document.' });
  }
});

// ── GET /api/documents ──────────────────────────────────────────────────────
// List all indexed documents.
router.get('/', (req, res) => {
  res.json({
    documents: vectorStore.listDocuments(),
    totalChunks: vectorStore.size,
  });
});

// ── DELETE /api/documents/:docId ────────────────────────────────────────────
// Remove a document and all its chunks from the index.
router.delete('/:docId', (req, res) => {
  vectorStore.removeDocument(req.params.docId);
  res.json({ success: true, totalChunks: vectorStore.size });
});

export default router;
