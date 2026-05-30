import OpenAI from 'openai';
import { embed } from './embedder.js';
import { vectorStore } from './vectorStore.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `You are a helpful assistant that answers questions using only the provided document context.

Rules:
- Ground every claim in the [Source N] blocks below.
- If the answer isn't in the context, say "I don't have enough information in the uploaded documents to answer that."
- Cite sources inline as [Source 1], [Source 2], etc.
- Be concise and factual.`;

/**
 * Core RAG pipeline — async generator so the caller can stream events.
 *
 * Events emitted:
 *   { type: 'sources', content: Array<{text, filename, score}> }
 *   { type: 'token',   content: string }
 *   { type: 'error',   content: string }
 *   { type: 'done' }
 *
 * @param {string} question
 * @param {number} [topK=5]
 * @yields {{ type: string, content: any }}
 */
export async function* ragQuery(question, topK = 5) {
  // ── Step 1: embed the user's question ──────────────────────────────────
  const queryEmbedding = await embed(question);

  // ── Step 2: retrieve relevant chunks ───────────────────────────────────
  const chunks = vectorStore.search(queryEmbedding, topK);

  if (chunks.length === 0) {
    yield {
      type: 'error',
      content: 'No documents in the index yet. Please upload a .txt or .md file first.',
    };
    return;
  }

  // ── Step 3: share source metadata with the frontend before streaming ───
  yield {
    type: 'sources',
    content: chunks.map(({ text, metadata, score }) => ({
      text,
      filename: metadata.filename,
      score: Math.round(score * 1000) / 1000,
    })),
  };

  // ── Step 4: build the context block for the prompt ─────────────────────
  const context = chunks
    .map((c, i) => `[Source ${i + 1} — ${c.metadata.filename}]\n${c.text}`)
    .join('\n\n---\n\n');

  // ── Step 5: stream the LLM answer ──────────────────────────────────────
  const stream = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    stream: true,
    temperature: 0.2,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user',   content: `Context:\n\n${context}\n\nQuestion: ${question}` },
    ],
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) yield { type: 'token', content: delta };
  }

  yield { type: 'done' };
}
