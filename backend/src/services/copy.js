// Müşterinin uzun/dağınık brief'ini KISA, vurucu reklam metnine çevirir.
// Birincil: ücretsiz LLM (Pollinations text). Yedek: kural-tabanlı çıkarım.
// İleride: Claude (kalite için) — aynı arayüz.

const trUpper = (s) => (typeof s === 'string' ? s.toLocaleUpperCase('tr-TR') : s);
const clean = (s) => (typeof s === 'string' && s.trim() ? s.trim().replace(/\s+/g, ' ') : null);

export async function writeCopy({ brand, brief }) {
  // Ücretsiz model bazen "reasoning" döküyor — 2 deneme hakkı ver
  for (let i = 0; i < 2; i++) {
    try {
      const llm = await llmCopy({ brand, brief });
      if (llm?.headline) return { ...llm, source: 'ai' };
    } catch (e) {
      console.warn(`Reklam metni denemesi ${i + 1} hata:`, e.message);
    }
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
- subheadline: en fazla 5 kelime, düzgün yazılmış destekleyici alt başlık`;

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
  return extractCopy(data);
}

// Yanıt ya doğrudan JSON nesnesi, ya chat zarfı, ya da reasoning içinde olabilir.
function extractCopy(data) {
  // 1) Doğrudan {headline,...} geldiyse
  if (data && typeof data === 'object' && (data.headline || data.HEADLINE)) {
    return normalize(data);
  }
  // 2) Metin alanlarından JSON ayıkla
  const text = [
    typeof data === 'string' ? data : null,
    data?.content,
    data?.choices?.[0]?.message?.content,
    data?.reasoning,
  ].filter(Boolean).join('\n');

  const blocks = text.match(/\{[\s\S]*?"headline"[\s\S]*?\}/gi);
  if (blocks) {
    for (const b of blocks.reverse()) {
      try {
        const o = JSON.parse(b);
        if (o.headline) return normalize(o);
      } catch { /* sıradakini dene */ }
    }
  }
  return null;
}

function normalize(o) {
  return {
    headline: clean(o.headline) ? trUpper(clean(o.headline)) : null,
    badge: clean(o.badge) || null,
    subheadline: clean(o.subheadline) || null,
  };
}

// ── Yedek: AI olmadan brief'ten makul metin çıkar ──────────
function heuristicCopy({ brand, brief }) {
  const text = (brief || '').trim();
  const pct = text.match(/%\s?(\d{1,3})|(\d{1,3})\s?%/);
  const badge = pct ? `%${pct[1] || pct[2]} İNDİRİM` : null;
  const words = text.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  const headline = trUpper(brand?.name || words.slice(0, 3).join(' ') || 'Kampanya');
  // alt başlık: ilk harfi büyük, düzgün
  let sub = words.slice(0, 5).join(' ');
  sub = sub ? sub.charAt(0).toLocaleUpperCase('tr-TR') + sub.slice(1) : null;
  return { headline, badge, subheadline: sub };
}
