// Marka kitini + brief'i birleştirip görsel üretim prompt'u kurar.
// "İnce kabuk" OLMAMAMIZIN sebebi tam burası: marka hafızası + yapılandırılmış prompt.
// İleride buraya logo kompozisyonu, referans görseller, model yönlendirme eklenecek.

export const FORMAT_SIZES = {
  'instagram-square': { width: 1024, height: 1024 },
  'instagram-story':  { width: 1024, height: 1820 },
};

export function buildPrompt({ brand, brief, format = 'instagram-square' }) {
  const parts = [];

  parts.push(`Professional ${format.replace('-', ' ')} social media design`);

  if (brand?.business_type) parts.push(`for a ${brand.business_type}`);
  if (brand?.name) parts.push(`brand "${brand.name}"`);

  parts.push(`concept: ${brief}`);

  const colors = [brand?.primary_color, brand?.secondary_color].filter(Boolean);
  if (colors.length) parts.push(`brand color palette ${colors.join(' and ')}`);

  if (brand?.tone) parts.push(`${brand.tone} mood`);

  parts.push('clean modern layout, sharp legible typography, marketing-ready, high quality');

  return parts.join(', ');
}
