import { createHash } from 'node:crypto';
import { put } from '@vercel/blob';
import sharp from 'sharp';
import { ClientError, mediaOrigin, storeId } from './portfolio.js';

export function uploadsReady() {
  return process.env.BLOB_STORE_ID === storeId;
}

// Re-encode on the server as well. A client cannot supply a filename, an SVG,
// metadata or an arbitrary blob destination. Only the two derivatives are public.
async function renditions(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length < 32 || bytes.length > 4_000_000)
    throw new ClientError(413, 'Spracovaná fotografia musí mať najviac 4 MB.');
  const webp =
    bytes.toString('latin1', 0, 4) === 'RIFF' &&
    bytes.toString('latin1', 8, 12) === 'WEBP' &&
    bytes.readUInt32LE(4) === bytes.length - 8;
  const jpeg = bytes.readUInt16BE(0) === 0xffd8 && bytes.readUInt16BE(bytes.length - 2) === 0xffd9;
  if (!webp && !jpeg) throw new ClientError(415, 'Nepodporovaný formát fotografie.');
  try {
    const source = sharp(bytes, { limitInputPixels: 2560 * 2560, failOn: 'warning' });
    const { format, width, height, pages } = await source.metadata();
    if (
      format !== (webp ? 'webp' : 'jpeg') ||
      (pages || 1) !== 1 ||
      !width ||
      !height ||
      Math.max(width, height) > 2560
    )
      throw new Error('Invalid dimensions');
    const render = (size, quality) =>
      source
        .clone()
        .rotate()
        .resize({ width: size, withoutEnlargement: true })
        .webp({ quality, effort: 4 })
        .toBuffer();
    return await Promise.all([render(2048, 91), render(840, 84)]);
  } catch {
    throw new ClientError(422, 'Obrázok sa nedá spracovať. Vyberte statickú fotografiu do 2 560 px.');
  }
}

export async function upload(bytes, write = put) {
  if (!uploadsReady()) throw new ClientError(503, 'Úložisko fotografií nie je pripojené.');
  const [large, small] = await renditions(bytes);
  const digest = createHash('sha256').update(bytes).digest('hex');
  // Identical retries write the same bytes to the same content-addressed paths.
  async function save(suffix, body) {
    const pathname = 'portfolio/v1/' + digest + suffix + '.webp';
    const result = await write(pathname, body, {
      access: 'public',
      storeId,
      contentType: 'image/webp',
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 31536000,
      abortSignal: AbortSignal.timeout(24000),
    });
    const url = new URL(result.url);
    if (url.href !== mediaOrigin + '/' + pathname) throw new Error('Unexpected image location');
    return url.href;
  }
  try {
    const [url] = await Promise.all([save('', large), save('-840', small)]);
    return { url };
  } catch (error) {
    console.error('ARHOS upload:', error?.name || 'Storage error');
    throw new ClientError(
      502,
      'Úložisko nepotvrdilo obe veľkosti fotografie. Koncept zostáva v prehliadači.',
    );
  }
}
