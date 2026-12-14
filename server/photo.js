import { createHash } from 'node:crypto';
import { ClientError, cloudName, validImage } from './portfolio.js';

export function uploadsReady() {
  return Boolean(process.env.CLOUDINARY_API_KEY?.trim() && process.env.CLOUDINARY_API_SECRET?.trim());
}

// Only accept flattened, browser-normalised images. Cloudinary performs the full image decode.
export async function upload(bytes) {
  if (!uploadsReady()) throw new ClientError(503, 'Na serveri chýbajú kľúče na nahrávanie fotografií.');
  if (!Buffer.isBuffer(bytes) || bytes.length < 32 || bytes.length > 4000000)
    throw new ClientError(413, 'Spracovaná fotografia musí mať najviac 4 MB.');
  const webp =
    bytes.toString('latin1', 0, 4) === 'RIFF' &&
    bytes.readUInt32LE(4) === bytes.length - 8 &&
    bytes.toString('latin1', 8, 12) === 'WEBP' &&
    ['VP8 ', 'VP8L', 'VP8X'].includes(bytes.toString('latin1', 12, 16));
  const jpeg = bytes.readUInt16BE(0) === 0xffd8 && bytes.readUInt16BE(bytes.length - 2) === 0xffd9;
  if (!webp && !jpeg) throw new ClientError(415, 'Nepodporovaný formát fotografie.');
  const id = 'arhos/' + createHash('sha256').update(bytes).digest('hex');
  const params = {
    allowed_formats: 'jpg,webp',
    asset_folder: 'arhos-web',
    overwrite: 'false',
    public_id: id,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const payload = Object.entries(params)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => k + '=' + v)
    .join('&');
  const signature = createHash('sha256')
    .update(payload + process.env.CLOUDINARY_API_SECRET)
    .digest('hex');
  const form = new FormData();
  for (const [key, value] of Object.entries({
    ...params,
    api_key: process.env.CLOUDINARY_API_KEY,
    signature,
  }))
    form.set(key, value);
  form.set(
    'file',
    new Blob([bytes], { type: webp ? 'image/webp' : 'image/jpeg' }),
    webp ? 'photo.webp' : 'photo.jpg',
  );
  const response = await fetch('https://api.cloudinary.com/v1_1/' + cloudName + '/image/upload', {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(25000),
    redirect: 'error',
  });
  if (!response.ok)
    throw new ClientError(502, 'Cloudinary nepotvrdilo nahratie. Skontrolujte súbor a nastavenie účtu.');
  const result = await response.json();
  if (
    result.public_id !== id ||
    !validImage(result.secure_url) ||
    !result.secure_url.includes('/' + id + '.') ||
    !['webp', 'jpg'].includes(result.format) ||
    ![result.width, result.height].every((side) => Number.isSafeInteger(side) && side > 0) ||
    Math.max(result.width, result.height) > 2560
  )
    throw new ClientError(422, 'Server nepotvrdil formát alebo rozmery fotografie.');
  return { url: result.secure_url };
}
