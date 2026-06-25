// Müşterinin uzun/dağınık brief'ini KISA reklam metnine çevirir.
// Birincil: ücretsiz LLM (Pollinations text). Yedek: kural-tabanlı çıkarım.
// İleride: Claude (kalite için) — aynı arayüz, tek satır değişir.

export async function writeCopy({ brand, brief }) {
  try {
    const llm = await llmCopy({ brand, brief });
    if (llm?.headline) return { ...llm, source: 'ai' };
  } catch (e) {
    console.warn('Reklam metni LLM hatası, yedeğe düşülüyor:', e.message);
  }
  return { ...heuristicCopy({ brand, brief }), source: 'fallback' };
}

async function llmCopy({ brand, brief }) {
  const sys = 'Sen kısa, vurucu Türkçe reklam metni yazan bir uzmansın. SADECE geçerli tek bir JSON nesnesi döndür, açıklama yapma.';
  const user =
`İşletme: ${brand?.name || 'işletme'}${brand?.business_type ? ' (' + brand.business_type + ')' : ''}, ton: ${brand?.tone || 'modern'}.
Müşterinin brief metni: "${brief}"
Şu anahtarlarla JSON üret:
- headline: en fazla 4 kelime, BÜYÜK HARF, dikkat çekici manşet
- badge: varsa indirim/teklif rozeti (örn "%20 İNDİRİM"), yoksa boş string
- subheadline: en fazla 5 kelime destekleyici alt başlık`;

  const res = await fetch('https://text.pollinations.ai/', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: 'openai-fast',
      messages: [
        { role: 'system', content: sys },
        { role: 'user', content: user },
      ],
    }),
    signal: AbortSignal.timeout(45000),
  });

  const data = await res.json();
  // Yanıt formatı değişebilir: content, choices, hatta reasoning içinde JSON olabilir.
  const text = [
    data?.content,
    data?.choices?.[0]?.message?.content,
    data?.reasoning,
    typeof data === 'string' ? data : null,
  ].filter(Boolean).join('\n');

  return parseCopyJson(text);
}

function parseCopyJson(text) {
  if (!text) return null;
  // "headline" içeren JSON bloklarını yakala, sonuncuyu (genelde nihai cevap) dene
  const blocks = text.match(/\{[\s\S]*?"headline"[\s\S]*?\}/g);
  if (!blocks) return null;
  for (const b of blocks.reverse()) {
    try {
      const o = JSON.parse(b);
      if (o.headline) {
        return {
          headline: clean(o.headline)?.toUpperCase() || null,
          badge: clean(o.badge) || null,
          subheadline: clean(o.subheadline) || null,
        };
      }
    } catch { /* sıradakini dene */ }
  }
  return null;
}

const clean = (s) => (typeof s === 'string' && s.trim() ? s.trim().replace(/\s+/g, ' ') : null);

// ── Yedek: AI olmadan brief'ten makul metin çıkar ──────────
function heuristicCopy({ brand, brief }) {
  const text = (brief || '').trim();
  const pct = text.match(/%\s?(\d{1,3})|(\d{1,3})\s?%/);
  const badge = pct ? `%${pct[1] || pct[2]} İNDİRİM` : null;
  const words = text.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  const headline = (brand?.name || words.slice(0, 3).join(' ') || 'KAMPANYA').toUpperCase();
  const subheadline = words.slice(0, 5).join(' ') || null;
  return { headline, badge, subheadline };
}
