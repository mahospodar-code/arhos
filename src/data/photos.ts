import catalogue from './portfolio.json';
import { cld, cover, type Project } from './site';

const entries: Partial<Record<string, { w: number; h: number; sk: string; en: string }>> = catalogue;
export function caption(url: string, project?: Project) {
  const custom = project?.captions?.[url];
  const base = entries[photoId(url)];
  if (!custom?.sk && !custom?.en) return base;
  return { sk: custom.sk || base?.sk || custom.en, en: custom.en || custom.sk || base?.en || '' };
}
export const photoId = (url: string) => url.split('/').pop()!.split('.')[0];

// Keep local copies of the original portfolio. New uploads have large and small WebP renditions in the studio’s Vercel store.
export function photo(url: string, layout = '100vw') {
  const id = photoId(url);
  const local = entries[id];
  const base = '/images/portfolio/' + id;
  const src = local ? base + '.webp' : cld(url, 1800);
  const stored = url.startsWith('https://dlxz9en8ucxehgrj.public.blob.vercel-storage.com/portfolio/v1/');
  const small = local ? base + '-840.webp' : stored ? url.replace(/\.webp$/, '-840.webp') : cld(url, 840);
  return {
    src,
    srcSet:
      small === src
        ? undefined
        : small + ' 840w, ' + src + ' ' + (local?.w ?? (stored ? 2048 : 1800)) + 'w',
    sizes: layout,
    width: local?.w,
    height: local?.h,
  };
}

// Preferred intro photos, in priority order, with their horizontal crop positions.
const introPositions = new Map([
  ['e2er1nlxlpt8ohegope9', '61%'],
  ['esyra5lot6bgvnqg9sui', '53%'],
  ['dvdfqhpnsdw5uhebogps', '51%'],
  ['csc2ohx5dltymzi7gqtw', '51%'],
]);

export function introPosition(url: string) {
  return introPositions.get(photoId(url)) ?? 'center';
}

// The editor and the homepage must agree on one introductory photo per project.
export function introPhoto(project: Project) {
  if (project.intro && project.images.includes(project.intro)) return project.intro;
  for (const id of introPositions.keys()) {
    const match = project.images.find((url) => photoId(url) === id);
    if (match) return match;
  }
  return cover(project);
}

export function selection(projects: Project[]) {
  return [...projects]
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
    .map((project) => ({ project, url: introPhoto(project) }));
}
