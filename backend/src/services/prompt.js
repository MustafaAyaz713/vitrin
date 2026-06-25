// Görsel üretim prompt'unu kurar.
// ÖNEMLİ (Yol B): artık YAZISIZ, boş alanlı bir ARKA PLAN istiyoruz.
// Yazıyı modele bırakmıyoruz — metni sonra biz (compose.js) basıyoruz.

export const FORMAT_SIZES = {
  'instagram-square': { width: 1024, height: 1024 },
  'instagram-story':  { width: 1024, height: 1820 },
};

export function buildPrompt({ brand, brief, format = 'instagram-square' }) {
  const parts = [];

  parts.push('Aesthetic photographic background for a social media poster');
  if (brand?.business_type) parts.push(`themed around a ${brand.business_type}`);
  parts.push(`scene and mood inspired by: ${brief}`);

  const colors = [brand?.primary_color, brand?.secondary_color].filter(Boolean);
  if (colors.length) parts.push(`color palette ${colors.join(' and ')}`);
  if (brand?.tone) parts.push(`${brand.tone} atmosphere`);

  // Yazı bırakma + metne yer aç
  parts.push(
    'professional product photography, soft depth of field, generous empty negative space at the bottom, ' +
    'clean uncluttered composition, NO text, no letters, no words, no typography, no watermark'
  );

  return parts.join(', ');
}
