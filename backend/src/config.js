import 'dotenv/config';

export const config = {
  port: process.env.PORT || 4000,
  falKey: process.env.FAL_KEY || '',
  model: process.env.FAL_MODEL || 'fal-ai/flux/dev',
  dbPath: process.env.DB_PATH || './data/vitrin.db',
};

if (!config.falKey) {
  console.warn('⚠️  FAL_KEY tanımlı değil. backend/.env içine ekle (fal.ai bedava kredi verir).');
}
