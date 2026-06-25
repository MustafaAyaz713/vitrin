import 'dotenv/config';

export const config = {
  port: process.env.PORT || 4000,

  // Görsel sağlayıcı: 'pollinations' (bedava, anahtarsız) | 'fal' (ücretli, yüksek kalite)
  provider: process.env.IMAGE_PROVIDER || 'pollinations',

  // fal kullanılırsa gerekli
  falKey: process.env.FAL_KEY || '',
  model: process.env.FAL_MODEL || 'fal-ai/flux/dev',

  dbPath: process.env.DB_PATH || './data/vitrin.db',
};

if (config.provider === 'fal' && !config.falKey) {
  console.warn('⚠️  IMAGE_PROVIDER=fal ama FAL_KEY tanımlı değil. backend/.env içine ekle.');
}
