/**
 * Text chunker — splits a document into overlapping word-window chunks.
 *
 * Why overlap? So that sentences that span a chunk boundary still appear
 * fully in at least one chunk, improving retrieval accuracy.
 *
 * @param {string} text       Raw document text
 * @param {object} [opts]
 * @param {number} [opts.chunkSize=200]  Max words per chunk
 * @param {number} [opts.overlap=30]     Words shared between consecutive chunks
 * @returns {string[]}
 */
export function chunkText(text, { chunkSize = 200, overlap = 30 } = {}) {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks = [];
  let start = 0;

  while (start < words.length) {
    const end = Math.min(start + chunkSize, words.length);
    chunks.push(words.slice(start, end).join(' '));
    if (end === words.length) break;
    start += chunkSize - overlap; // slide forward with overlap
  }

  return chunks;
}
