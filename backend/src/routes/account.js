import { Router } from 'express';
import { createUser, getUser, upgrade } from '../services/credits.js';
import { PLANS } from '../services/plans.js';

export const accountRouter = Router();

// Planları listele
accountRouter.get('/plans', (_req, res) => res.json(Object.values(PLANS)));

// Yeni kullanıcı (otomatik ücretsiz deneme)
accountRouter.post('/users', (req, res) => {
  res.status(201).json(createUser(req.body?.email));
});

// Kullanıcı / bakiye
accountRouter.get('/users/:id', (req, res) => {
  const u = getUser(req.params.id);
  if (!u) return res.status(404).json({ error: 'kullanıcı bulunamadı' });
  res.json(u);
});

// Plana yükselt (simülasyon)
accountRouter.post('/users/:id/upgrade', (req, res) => {
  try {
    res.json(upgrade(req.params.id, req.body?.plan));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
