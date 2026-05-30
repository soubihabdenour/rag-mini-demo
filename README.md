# RAG Mini Demo

A minimal, fully-functional **Retrieval-Augmented Generation** app built from scratch.

Upload `.txt` or `.md` files → ask questions → get cited, streamed answers grounded in your documents.

![RAG pipeline: upload → chunk → embed → retrieve → answer](https://img.shields.io/badge/pipeline-upload%20→%20chunk%20→%20embed%20→%20retrieve%20→%20answer-blue)

## What it demonstrates

| Skill | Implementation |
|---|---|
| RAG pipeline | Chunk → batch-embed → cosine search → prompt-with-context |
| In-memory vector store | Cosine similarity from scratch, no external DB |
| Streaming LLM | `gpt-4o-mini` via SSE, token-by-token to the browser |
| Vue 3 + Pinia | Composition API, `<script setup>`, reactive stores |
| Full-stack monorepo | npm workspaces, Express + Vite with proxy |

## Tech stack

- **Backend** — Node.js 20+, Express 4, OpenAI SDK, Multer
- **Frontend** — Vue 3, Pinia, Vite, Bootstrap 5
- **AI** — `text-embedding-3-small` (embeddings) + `gpt-4o-mini` (chat)
- **Storage** — in-memory (restart resets the index — by design for a demo)

## Quick start

```bash
# 1. Clone and install
git clone https://github.com/your-username/rag-mini-demo
cd rag-mini-demo
npm install

# 2. Configure
cp .env.example backend/.env
# Edit backend/.env — add your OPENAI_API_KEY

# 3. Run (both servers concurrently)
npm run dev
# → Backend:  http://localhost:4000
# → Frontend: http://localhost:5173
```

## How RAG works (code walkthrough)

```
User uploads file.txt
  └─ backend/src/services/chunker.js      — split into 200-word overlapping chunks
  └─ backend/src/services/embedder.js     — embedBatch() → one OpenAI API call
  └─ backend/src/services/vectorStore.js  — store {text, embedding, metadata}

User asks a question
  └─ backend/src/services/rag.js          — embed question
                                          — vectorStore.search() → top-5 cosine matches
                                          — build context string
                                          — stream gpt-4o-mini with SSE
  └─ frontend/src/stores/chat.js          — parse SSE stream, update reactive state
```

## API

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/documents` | Upload & index a file |
| `GET`  | `/api/documents` | List indexed documents |
| `DELETE` | `/api/documents/:docId` | Remove from index |
| `POST` | `/api/chat` | RAG query → SSE stream |

## Extending this

- **Persistent storage** → swap `vectorStore.js` for MongoDB Atlas Vector Search or Pinecone
- **More file types** → add PDF parsing with `pdf-parse`, DOCX with `mammoth`
- **Better chunking** → sentence-aware splitting with `compromise` or `langchain`
- **Hybrid search** → combine cosine similarity with BM25 keyword search

## License

MIT
