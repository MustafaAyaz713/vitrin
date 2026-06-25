import { config } from '../config.js';
import * as pollinations from './providers/pollinations.js';
import * as fal from './providers/fal.js';

// Sağlayıcı seçimi — config.provider'a göre. Yenisini eklemek = buraya bir satır.
const providers = { pollinations, fal };

export function generateImage(args) {
  const provider = providers[config.provider] || providers.pollinations;
  return provider.generateImage(args);
}

// Geçmiş/maliyet için etiket
export function modelLabel() {
  return config.provider === 'fal' ? config.model : 'pollinations/flux';
}

export function unitCost() {
  return config.provider === 'fal' ? 0.03 : 0; // pollinations bedava
}
