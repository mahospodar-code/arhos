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

export const views = {
  e2er1nlxlpt8ohegope9: { drawing: 'garden', position: '61%' },
  esyra5lot6bgvnqg9sui: { drawing: 'living', position: '53%' },
  dvdfqhpnsdw5uhebogps: { drawing: 'street', position: '51%' },
  csc2ohx5dltymzi7gqtw: { drawing: 'bath', position: '51%' },
} as const;

export function viewFor(url: string) {
  const id = photoId(url);
  return Object.hasOwn(views, id) ? views[id as keyof typeof views] : undefined;
}

// One photograph per project first, then a second pass for the closer views.
export function selection(projects: Project[]) {
  const ordered = [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  const sets = ordered.map((project) => {
    const chosen = Object.keys(views)
      .map((id) => project.images.find((url) => photoId(url) === id))
      .filter((url): url is string => !!url);
    const manual = project.intro && project.images.includes(project.intro) ? project.intro : null;
    const urls = manual ? [manual] : chosen;
    return (urls.length ? urls : [cover(project)]).map((url) => ({ project, url }));
  });
  return [...sets.map((set) => set[0]), ...sets.flatMap((set) => set.slice(1))];
}
