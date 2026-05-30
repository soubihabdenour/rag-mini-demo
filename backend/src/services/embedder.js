import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// text-embedding-3-small: fast, cheap, 1536 dimensions — perfect for demos
const MODEL = 'text-embedding-3-small';
const MAX_INPUT_CHARS = 8_000; // safety trim per OpenAI token limits

/**
 * Embed a single string.
 * @param {string} text
 * @returns {Promise<number[]>}
 */
export async function embed(text) {
  const res = await openai.embeddings.create({
    model: MODEL,
    input: text.slice(0, MAX_INPUT_CHARS),
  });
  return res.data[0].embedding;
}

/**
 * Embed multiple strings in a single API call.
 * OpenAI supports up to 2048 inputs per request.
 * @param {string[]} texts
 * @returns {Promise<number[][]>}
 */
export async function embedBatch(texts) {
  const res = await openai.embeddings.create({
    model: MODEL,
    input: texts.map((t) => t.slice(0, MAX_INPUT_CHARS)),
  });
  // Results are returned in the same order as input
  return res.data.map((d) => d.embedding);
}
