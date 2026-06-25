import { db } from '../db.js';
import { PLANS, getPlan } from './plans.js';

export function logLedger(userId, delta, reason) {
  db.prepare('INSERT INTO credit_ledger (user_id, delta, reason) VALUES (?, ?, ?)').run(userId, delta, reason);
}

export function getUser(id) {
  return db.prepare('SELECT id, email, plan, credits, trial_granted, created_at FROM users WHERE id = ?').get(id);
}

// Yeni kullanıcı → otomatik ücretsiz deneme kredisi
export function createUser(email) {
  const info = db.prepare(
    `INSERT INTO users (email, plan, credits, trial_granted) VALUES (?, 'trial', ?, 1)`
  ).run(email || null, PLANS.trial.trialCredits);
  const id = info.lastInsertRowid;
  logLedger(id, PLANS.trial.trialCredits, 'trial');
  return getUser(id);
}

// 1 kredi düş (atomik). Kredi yoksa ok:false döner.
export const deductCredit = db.transaction((userId, reason = 'generation') => {
  const u = db.prepare('SELECT credits FROM users WHERE id = ?').get(userId);
  if (!u) throw new Error('kullanıcı bulunamadı');
  if (u.credits <= 0) return { ok: false, credits: 0 };
  db.prepare('UPDATE users SET credits = credits - 1 WHERE id = ?').run(userId);
  logLedger(userId, -1, reason);
  return { ok: true, credits: u.credits - 1 };
});

// Plana yükselt (ŞİMDİLİK SİMÜLASYON — gerçek ödeme iyzico/Stripe sonra)
export function upgrade(userId, planId) {
  const plan = getPlan(planId);
  if (!plan || planId === 'trial') throw new Error('geçersiz plan');
  db.prepare('UPDATE users SET plan = ?, credits = credits + ? WHERE id = ?')
    .run(planId, plan.monthlyCredits, userId);
  logLedger(userId, plan.monthlyCredits, 'upgrade:' + planId);
  return getUser(userId);
}
