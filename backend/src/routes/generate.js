import { Router } from 'express';
import { db } from '../db.js';
import { buildPrompt, FORMAT_SIZES } from '../services/prompt.js';
import { generateImage } from '../services/falai.js';
import { config } from '../config.js';

export const generateRouter = Router();

// ── Marka oluştur ────────────────────────────────────────
generateRouter.post('/brands', (req, res) => {
  const { name, business_type, primary_color, secondary_color, tone, logo_url } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name zorunlu' });

  const info = db.prepare(`
    INSERT INTO brands (name, business_type, primary_color, secondary_color, tone, logo_url)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(name, business_type, primary_color, secondary_color, tone, logo_url);

  const brand = db.prepare('SELECT * FROM brands WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(brand);
});

generateRouter.get('/brands/:id', (req, res) => {
  const brand = db.prepare('SELECT * FROM brands WHERE id = ?').get(req.params.id);
  if (!brand) return res.status(404).json({ error: 'marka bulunamadı' });
  res.json(brand);
});

// ── Görsel üret ──────────────────────────────────────────
generateRouter.post('/generate', async (req, res) => {
  const { brandId, brief, format = 'instagram-square' } = req.body || {};
  if (!brief) return res.status(400).json({ error: 'brief zorunlu' });

  const brand = brandId ? db.prepare('SELECT * FROM brands WHERE id = ?').get(brandId) : null;
  const prompt = buildPrompt({ brand, brief, format });
  const size = FORMAT_SIZES[format] || FORMAT_SIZES['instagram-square'];

  // Önce kaydı 'pending' aç (geçmiş + maliyet takibi için)
  const row = db.prepare(`
    INSERT INTO generations (brand_id, brief, prompt, model, status)
    VALUES (?, ?, ?, ?, 'pending')
  `).run(brandId || null, brief, prompt, config.model);
  const id = row.lastInsertRowid;

  try {
    const { url } = await generateImage({ prompt, ...size });
    db.prepare(`UPDATE generations SET image_url = ?, status = 'done', cost_usd = 0.03 WHERE id = ?`)
      .run(url, id);
    res.json({ id, prompt, image_url: url, status: 'done' });
  } catch (err) {
    db.prepare(`UPDATE generations SET status = 'error' WHERE id = ?`).run(id);
    res.status(502).json({ id, error: err.message, status: 'error' });
  }
});

// ── Geçmiş ───────────────────────────────────────────────
generateRouter.get('/generations', (_req, res) => {
  const rows = db.prepare('SELECT * FROM generations ORDER BY id DESC LIMIT 50').all();
  res.json(rows);
});
