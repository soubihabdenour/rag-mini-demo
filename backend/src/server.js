import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { validateEnv } from './config/env.js';
import documentsRouter from './routes/documents.js';
import chatRouter from './routes/chat.js';

validateEnv();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173'] }));
app.use(express.json());

app.use('/api/documents', documentsRouter);
app.use('/api/chat', chatRouter);

// Health check
app.get('/api/health', (_, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`RAG demo backend → http://localhost:${PORT}`);
});
