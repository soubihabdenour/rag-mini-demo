import { Router } from 'express';
import { ragQuery } from '../services/rag.js';

const router = Router();

/**
 * POST /api/chat
 * Body: { question: string, topK?: number }
 *
 * Returns a Server-Sent Events stream with the following event shapes:
 *   data: {"type":"sources","content":[{text,filename,score},...]}
 *   data: {"type":"token","content":"...partial text..."}
 *   data: {"type":"error","content":"...message..."}
 *   data: {"type":"done"}
 */
router.post('/', async (req, res) => {
  const { question, topK = 5 } = req.body;

  if (!question?.trim()) {
    return res.status(400).json({ error: '"question" is required.' });
  }

  // SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const send = (payload) => res.write(`data: ${JSON.stringify(payload)}\n\n`);

  try {
    for await (const event of ragQuery(question, topK)) {
      send(event);
    }
  } catch (err) {
    console.error('[chat] Stream error:', err);
    send({ type: 'error', content: 'An unexpected error occurred.' });
  } finally {
    res.end();
  }
});

export default router;
