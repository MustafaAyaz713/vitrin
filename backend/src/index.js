import express from 'express';
import { config } from './config.js';
import { generateRouter } from './routes/generate.js';

const app = express();
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api', generateRouter);

// 127.0.0.1 değil 0.0.0.0 — container/tunnel arkasından erişim için (erolayaz dersini hatırla!)
app.listen(config.port, '0.0.0.0', () => {
  console.log(`🪟 Vitrin backend → http://0.0.0.0:${config.port}`);
});
