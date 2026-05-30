/**
 * In-memory vector store using cosine similarity.
 *
 * Purpose: zero-dependency, runnable locally without any external service.
 * In production you would swap this for MongoDB Atlas Vector Search,
 * Pinecone, Qdrant, pgvector, etc.
 */

/**
 * Cosine similarity between two equal-length vectors.
 * Returns a value in [-1, 1]; higher = more similar.
 * @param {number[]} a
 * @param {number[]} b
 * @returns {number}
 */
function cosineSimilarity(a, b) {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot  += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const mag = Math.sqrt(magA) * Math.sqrt(magB);
  return mag === 0 ? 0 : dot / mag;
}

class VectorStore {
  constructor() {
    /**
     * @type {Array<{
     *   id: string,
     *   text: string,
     *   embedding: number[],
     *   metadata: { docId: string, filename: string, chunkIndex: number }
     * }>}
     */
    this.items = [];
  }

  /** Insert a pre-embedded chunk. */
  add({ id, text, embedding, metadata }) {
    this.items.push({ id, text, embedding, metadata });
  }

  /**
   * Return the top-K most similar chunks to a query embedding.
   * @param {number[]} queryEmbedding
   * @param {number}   topK
   * @returns {Array<{id, text, metadata, score}>}
   */
  search(queryEmbedding, topK = 5) {
    return this.items
      .map((item) => ({
        id: item.id,
        text: item.text,
        metadata: item.metadata,
        score: cosineSimilarity(queryEmbedding, item.embedding),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  /** Remove all chunks that belong to a given document. */
  removeDocument(docId) {
    this.items = this.items.filter((item) => item.metadata.docId !== docId);
  }

  /** List unique documents currently in the store. */
  listDocuments() {
    const seen = new Set();
    const docs = [];
    for (const item of this.items) {
      const { docId, filename } = item.metadata;
      if (!seen.has(docId)) {
        seen.add(docId);
        docs.push({ docId, filename });
      }
    }
    return docs;
  }

  get size() {
    return this.items.length;
  }
}

// Singleton shared across all requests during the server lifetime
export const vectorStore = new VectorStore();
