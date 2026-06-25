import { Router } from 'express';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { db } from '../db.js';
import { config } from '../config.js';
import { buildPrompt, FORMAT_SIZES } from '../services/prompt.js';
import { generateImage, modelLabel, unitCost } from '../services/image.js';
import { writeCopy } from '../services/copy.js';
import { composePoster } from '../services/compose.js';
import { getUser, deductCredit } from '../services/credits.js';

export const generateRouter = Router();

export const OUT_DIR = join(dirname(config.dbPath), 'outputs');
mkdirSync(OUT_DIR, { recursive: true });

// ── Marka ────────────────────────────────────────────────
generateRouter.post('/brands', (req, res) => {
  const { userId, name, business_type, primary_color, secondary_color, tone, logo_url } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name zorunlu' });

  const info = db.prepare(`
    INSERT INTO brands (user_id, name, business_type, primary_color, secondary_color, tone, logo_url)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(userId || null, name, business_type, primary_color, secondary_color, tone, logo_url);

  res.status(201).json(db.prepare('SELECT * FROM brands WHERE id = ?').get(info.lastInsertRowid));
});

generateRouter.get('/brands/:id', (req, res) => {
  const brand = db.prepare('SELECT * FROM brands WHERE id = ?').get(req.params.id);
  if (!brand) return res.status(404).json({ error: 'marka bulunamadı' });
  res.json(brand);
});

// ── Poster üret (kredi kontrollü) ────────────────────────
generateRouter.post('/generate', async (req, res) => {
  const { userId, brandId, brief, format = 'instagram-square' } = req.body || {};
  if (!brief) return res.status(400).json({ error: 'brief zorunlu' });
  if (!userId) return res.status(401).json({ error: 'userId gerekli' });

  const user = getUser(userId);
  if (!user) return res.status(401).json({ error: 'kullanıcı bulunamadı' });
  if (user.credits <= 0) {
    return res.status(402).json({ error: 'Krediniz bitti', credits: 0, needUpgrade: true });
  }

  const brand = brandId ? db.prepare('SELECT * FROM brands WHERE id = ?').get(brandId) : null;
  const prompt = buildPrompt({ brand, brief, format });
  const size = FORMAT_SIZES[format] || FORMAT_SIZES['instagram-square'];

  const row = db.prepare(`
    INSERT INTO generations (user_id, brand_id, brief, prompt, model, status)
    VALUES (?, ?, ?, ?, ?, 'pending')
  `).run(userId, brandId || null, brief, prompt, modelLabel());
  const id = row.lastInsertRowid;

  try {
    // 1) Reklam metni (AI) + 2) yazısız arka plan — paralel
    const [copy, bg] = await Promise.all([
      writeCopy({ brand, brief }),
      generateImage({ prompt, ...size }),
    ]);

    // 3) Arka planı indir
    const bgRes = await fetch(bg.url, { signal: AbortSignal.timeout(75000) });
    if (!bgRes.ok) throw new Error('arka plan indirilemedi: ' + bgRes.status);
    const bgBuffer = Buffer.from(await bgRes.arrayBuffer());

    // 4) Metni görsele bas (Yol B)
    const poster = await composePoster({ bgBuffer, copy, brand, ...size });

    // 5) Kaydet
    const file = `${id}.jpg`;
    writeFileSync(join(OUT_DIR, file), poster);
    const image_url = `/outputs/${file}`;

    // 6) Krediyi düş (sadece başarıda)
    const charge = deductCredit(userId, 'generation');

    db.prepare(`
      UPDATE generations
      SET headline = ?, subheadline = ?, badge = ?, copy_source = ?,
          image_url = ?, status = 'done', cost_usd = ?
      WHERE id = ?
    `).run(copy.headline, copy.subheadline, copy.badge, copy.source, image_url, unitCost(), id);

    res.json({ id, copy, image_url, status: 'done', credits: charge.credits });
  } catch (err) {
    db.prepare(`UPDATE generations SET status = 'error' WHERE id = ?`).run(id);
    res.status(502).json({ id, error: err.message, status: 'error' });
  }
});

// ── Geçmiş (kullanıcıya göre) ────────────────────────────
generateRouter.get('/generations', (req, res) => {
  const { userId } = req.query;
  const rows = userId
    ? db.prepare('SELECT * FROM generations WHERE user_id = ? ORDER BY id DESC LIMIT 50').all(userId)
    : db.prepare('SELECT * FROM generations ORDER BY id DESC LIMIT 50').all();
  res.json(rows);
});
