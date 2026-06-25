import { createCanvas, loadImage } from '@napi-rs/canvas';
import { fontFace } from './font.js';

// YOL B: AI arka planı (yazısız) + üstüne BİZİM bastığımız reklam metni = kusursuz poster.
export async function composePoster({ bgBuffer, copy, brand, width = 1024, height = 1024 }) {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // 1) Arka planı oranı koruyarak doldur (cover)
  const bg = await loadImage(bgBuffer);
  drawCover(ctx, bg, width, height);

  // 2) Okunabilirlik için alttan koyu gradyan perde
  const grad = ctx.createLinearGradient(0, height * 0.35, 0, height);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.74)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const accent = brand?.primary_color || '#d9a05b';
  const pad = Math.round(width * 0.07);
  const maxW = width - pad * 2;

  // 3) İndirim rozeti — sağ üst
  if (copy?.badge) drawBadge(ctx, copy.badge, width - pad, pad, accent);

  // 4) Metin bloğu — alt sol (alttan yukarı diziyoruz)
  let y = height - pad;

  if (copy?.subheadline) {
    const s = Math.round(width * 0.040);
    ctx.font = `600 ${s}px ${fontFace}`;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(fit(ctx, copy.subheadline, maxW), pad, y);
    y -= Math.round(s * 1.5);
  }

  if (copy?.headline) {
    const s = Math.round(width * 0.088);
    ctx.font = `800 ${s}px ${fontFace}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const lines = wrapLines(ctx, copy.headline.toUpperCase(), maxW);
    for (let i = lines.length - 1; i >= 0; i--) {
      ctx.fillStyle = '#ffffff';
      ctx.fillText(lines[i], pad, y);
      y -= Math.round(s * 1.06);
    }
    // accent vurgu şeridi
    ctx.fillStyle = accent;
    ctx.fillRect(pad, y + Math.round(s * 0.25), Math.round(width * 0.13), Math.round(height * 0.012));
  }

  return canvas.toBuffer('image/jpeg', 92);
}

// ── yardımcılar ──────────────────────────────────────────
function drawCover(ctx, img, w, h) {
  const r = Math.max(w / img.width, h / img.height);
  const nw = img.width * r, nh = img.height * r;
  ctx.drawImage(img, (w - nw) / 2, (h - nh) / 2, nw, nh);
}

function drawBadge(ctx, text, anchorX, anchorY, color) {
  const r = Math.round(ctx.canvas.width * 0.092);
  const x = anchorX - r, y = anchorY + r;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.stroke();

  ctx.fillStyle = readableOn(color);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const parts = text.split(' ');
  if (parts.length >= 2) {
    ctx.font = `800 ${Math.round(r * 0.52)}px ${fontFace}`;
    ctx.fillText(parts[0], x, y - r * 0.18);
    ctx.font = `700 ${Math.round(r * 0.26)}px ${fontFace}`;
    ctx.fillText(parts.slice(1).join(' '), x, y + r * 0.32);
  } else {
    ctx.font = `800 ${Math.round(r * 0.42)}px ${fontFace}`;
    ctx.fillText(text, x, y);
  }
}

function wrapLines(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// Tek satıra sığmıyorsa kısalt (subheadline için)
function fit(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 3 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}

function readableOn(hex) {
  const h = (hex || '').replace('#', '');
  if (h.length < 6) return '#ffffff';
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? '#1a1208' : '#ffffff';
}
