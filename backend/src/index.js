import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { config } from './config.js';
import { generateRouter } from './routes/generate.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api', generateRouter);

// Basit web arayüzü (public/index.html)
app.use(express.static(join(__dirname, '..', 'public')));

// 127.0.0.1 değil 0.0.0.0 — container/tunnel arkasından erişim için (erolayaz dersini hatırla!)
app.listen(config.port, '0.0.0.0', () => {
  console.log(`🪟 Vitrin backend → http://0.0.0.0:${config.port}`);
});
