import { renameImages, type Draft } from './model';
import type { Project } from '../data/site';

const dbName = 'arhos-studio';
const storeName = 'portfolio';
let db: Promise<IDBDatabase> | undefined;
function database() {
  if (!db)
    db = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(dbName, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(storeName);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  return db;
}

export async function readDraft(): Promise<Draft | undefined> {
  const conn = await database();
  return new Promise((resolve, reject) => {
    const req = conn.transaction(storeName).objectStore(storeName).get('current');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Persist photos as Blobs, never credentials. Blob URLs are only valid in one document.
export async function writeDraft(draft?: Draft) {
  const conn = await database();
  return new Promise<void>((resolve, reject) => {
    const tx = conn.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    if (draft) store.put(draft, 'current');
    else store.delete('current');
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
}

const hashes = new WeakMap<Blob, string>();
export async function fingerprint(blob: Blob) {
  const cached = hashes.get(blob);
  if (cached) return cached;
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()));
  const hash = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  hashes.set(blob, hash);
  return hash;
}

export class Media {
  blobs = new Map<string, Blob>();
  add(blob: Blob) {
    const url = URL.createObjectURL(blob);
    this.blobs.set(url, blob);
    return url;
  }
  restore(draft: Draft) {
    const urls = new Map(Object.entries(draft.files).map(([key, blob]) => [key, this.add(blob)]));
    return renameImages(draft.projects, urls);
  }
  used(projects: Project[]) {
    const visible = new Set(projects.flatMap((p) => p.images));
    return Object.fromEntries([...this.blobs].filter(([url]) => visible.has(url)));
  }
  release(keep: Project[] = []) {
    const visible = new Set(keep.flatMap((p) => p.images));
    for (const url of this.blobs.keys()) {
      if (!visible.has(url)) {
        URL.revokeObjectURL(url);
        this.blobs.delete(url);
      }
    }
  }
}

function encode(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Fotografiu sa nepodarilo spracovať.'))),
      type,
      quality,
    ),
  );
}

// Re-encoding removes EXIF (including GPS). Keep the binary below the function request limit.
export async function prepare(file: File) {
  if (file.size > 30 * 1024 * 1024) throw new Error('Maximálna veľkosť je 30 MB.');
  if (!file.size || !['image/jpeg', 'image/webp', 'image/png'].includes(file.type))
    throw new Error('Vyberte JPG, PNG alebo WebP.');
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const starts = (seq: number[]) => seq.every((v, i) => b[i] === v);
  if (
    !starts([255, 216, 255]) &&
    !starts([137, 80, 78, 71, 13, 10, 26, 10]) &&
    !(starts([82, 73, 70, 70]) && String.fromCharCode(...b.slice(8, 12)) === 'WEBP')
  )
    throw new Error('Súbor nemá platný formát obrázka.');
  const image = await createImageBitmap(file).catch(() => {
    throw new Error('Obrázok sa nedá načítať.');
  });
  const canvas = document.createElement('canvas');
  try {
    if (image.width * image.height > 80000000) throw new Error('Fotografia presahuje 80 megapixelov.');
    const ratio = Math.min(1, 2560 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Spracovanie obrázkov nie je dostupné.');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    let blob = await encode(canvas, 'image/webp', 0.9);
    if (blob.type !== 'image/webp') blob = await encode(canvas, 'image/jpeg', 0.91);
    if (blob.size > 4000000) blob = await encode(canvas, blob.type, 0.78);
    if (blob.size > 4000000) throw new Error('Skúste fotografiu s menším rozlíšením.');
    return blob;
  } finally {
    image.close();
    canvas.width = 0;
    canvas.height = 0;
  }
}
