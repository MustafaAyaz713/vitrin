import { GlobalFonts } from '@napi-rs/canvas';
import { existsSync } from 'node:fs';

// Türkçe destekli bir yazı tipi bul ve kaydet. Mac'te Arial, Pi/Debian'da DejaVu.
const CANDIDATES = [
  process.env.FONT_PATH,
  '/System/Library/Fonts/Supplemental/Arial Bold.ttf',          // macOS
  '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',        // Debian / Raspberry Pi
  '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
].filter(Boolean);

const FAMILY = 'Vitrin';
let registered = false;

for (const p of CANDIDATES) {
  if (existsSync(p)) {
    GlobalFonts.registerFromPath(p, FAMILY);
    registered = true;
    console.log(`🅵 Font: ${p}`);
    break;
  }
}
if (!registered) console.warn('⚠️  Özel font bulunamadı, sistem fontuna düşülecek.');

export const fontFace = registered ? FAMILY : 'Arial';
