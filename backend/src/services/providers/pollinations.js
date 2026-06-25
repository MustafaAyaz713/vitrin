// Pollinations — ücretsiz, anahtarsız görsel üretimi.
// URL'in kendisi görseli üretir (istek anında). Sabit seed → aynı prompt aynı görsel
// (galeri kararlı kalsın diye). Görseli Pi değil, Pollinations üretir.
export async function generateImage({ prompt, width = 1024, height = 1024, seed }) {
  const s = seed ?? Math.floor(Math.random() * 1_000_000_000);
  const qs = new URLSearchParams({
    width: String(width),
    height: String(height),
    model: 'flux',
    nologo: 'true',
    seed: String(s),
  });
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?${qs}`;
  return { url, raw: { provider: 'pollinations', seed: s } };
}
