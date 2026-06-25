import { fal } from '@fal-ai/client';
import { config } from '../config.js';

fal.config({ credentials: config.falKey });

// fal.ai üzerinden görsel üretir. Görseli Pi DEĞİL, fal'daki GPU üretir.
// Dönen URL fal'ın CDN'inde barınır (MVP için yeterli; sonra kendi depolamamıza indiririz).
export async function generateImage({ prompt, width = 1024, height = 1024 }) {
  const result = await fal.subscribe(config.model, {
    input: {
      prompt,
      image_size: { width, height },
      num_images: 1,
    },
    logs: false,
  });

  const image = result?.data?.images?.[0];
  if (!image?.url) throw new Error('fal.ai görsel döndürmedi');

  return { url: image.url, raw: result.data };
}
