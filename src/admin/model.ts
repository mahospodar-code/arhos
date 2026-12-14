import { cover, type Project } from '../data/site';
import raw from '../data/projects.json';

export const localMode = ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
export const categories = ['Rezidenčné', 'Interiéry', 'Komerčné', 'Iné'];
export type Portfolio = { version: string; projects: Project[]; uploadsReady: boolean };
export type Draft = { version: string; projects: Project[]; selected: number; files: Record<string, Blob> };

export function localPortfolio(): Portfolio {
  return {
    version: 'local-v1',
    uploadsReady: false,
    projects: (raw.sk as Project[]).map((p) => {
      const translation = raw.en.find((item) => item.id === p.id);
      return {
        ...p,
        titleEn: p.titleEn ?? translation?.title,
        descriptionEn: p.descriptionEn ?? translation?.description,
      };
    }),
  };
}

export const newProject = (id: number): Project => ({
  id,
  title: '',
  category: categories[0],
  location: '',
  year: String(new Date().getFullYear()),
  area: '',
  description: '',
  images: [],
  cover: 0,
});

export function changeImages(p: Project, images: string[]): Project {
  const captions = Object.fromEntries(
    Object.entries(p.captions || {}).filter(([url]) => images.includes(url)),
  );
  return {
    ...p,
    images,
    cover: Math.max(0, images.indexOf(cover(p))),
    intro: p.intro && images.includes(p.intro) ? p.intro : undefined,
    captions,
  };
}

export function renameImages(projects: Project[], map: Map<string, string>): Project[] {
  const rename = (url: string) => map.get(url) || url;
  return projects.map((p) => ({
    ...p,
    images: p.images.map(rename),
    intro: p.intro && rename(p.intro),
    captions:
      p.captions &&
      Object.fromEntries(Object.entries(p.captions).map(([url, value]) => [rename(url), value])),
  }));
}

export function move<T>(items: T[], from: number, to: number) {
  const next = items.slice();
  if (from < 0 || to < 0 || to >= items.length || from >= items.length) return items;
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export function validate(projects: Project[]) {
  if (!projects.length) return 'Portfólio potrebuje aspoň jeden projekt.';
  if (projects.length > 200) return 'V portfóliu môže byť najviac 200 projektov.';
  for (const [index, p] of projects.entries()) {
    if (!p.title.trim()) return 'Doplňte názov projektu č. ' + (index + 1) + '.';
    if (!p.images.length) return 'Pridajte aspoň jednu fotografiu pre projekt „' + p.title + '“.';
    if (p.images.length > 100) return 'V projekte „' + p.title + '“ môže byť najviac 100 fotografií.';
    if (new Set(p.images).size !== p.images.length)
      return 'Odstráňte duplicitné fotografie v projekte „' + p.title + '“.';
  }
  return '';
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function api<T>(action: string, data: Record<string, unknown> | Blob = {}): Promise<T> {
  if (location.origin !== 'https://www.arhos.sk') throw new Error('Zápis je dostupný iba na www.arhos.sk.');
  const binary = data instanceof Blob;
  const response = await fetch(action === 'login' ? '/api/login' : '/api/publish', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    headers: {
      'Content-Type': binary ? 'application/octet-stream' : 'application/json',
      'X-Arhos-Admin': '1',
    },
    body: binary ? data : JSON.stringify({ action, ...data }),
    signal: AbortSignal.timeout(35000),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result)
    throw new ApiError(response.status, result?.error || 'Server nedokončil požiadavku. Skúste znova.');
  return result as T;
}

export const message = (err: unknown) =>
  err instanceof ApiError
    ? err.message
    : 'Spojenie so serverom zlyhalo. Skontrolujte pripojenie a skúste znova.';
