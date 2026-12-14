import raw from './projects.json';
import { oneProject, worstProjects } from './projects.worst';

export type Project = {
  id: number;
  title: string;
  titleEn?: string;
  descriptionEn?: string;
  category: string;
  location: string;
  year: string;
  images: string[];
  description: string;
  area?: string;
  /** Index titulnej fotky v poli images (default 0). */
  cover?: number;
  /** Hlavný projekt — jeho fotka je v hero na úvodnej stránke (nastavuje sa v /admin). */
  featured?: boolean;
  intro?: string;
  captions?: Record<string, { sk: string; en: string }>;
};

/** Dev-only prepínač dát (?data=worst | one | empty) — break-ui test; v produkcii vždy reálne dáta. */
const devData = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('data') : null;

const source: Project[] =
  devData === 'worst'
    ? worstProjects()
    : devData === 'one'
      ? oneProject()
      : devData === 'empty'
        ? []
        : (raw as { sk: Project[] }).sk;

/** Verejné sú len projekty s aspoň jednou fotkou — /admin dovolí uložiť aj rozpracovaný bez fotiek. */
export const projects: Project[] = source.filter((p) => p.images.length > 0);

/** Cloudinary transformácia — automatický formát/kvalita + šírka (rýchle LCP). */
export const cld = (url: string, w: number) =>
  url.includes('/upload/') ? url.replace('/upload/', `/upload/f_auto,q_auto,w_${w}/`) : url;

/** „190“, „190 m2“ aj „190 m²“ → „190 m²“; prázdne → null. */
export const areaLabel = (p: Project) => {
  const value = (p.area ?? '').trim().replace(/\s*m(2|²)?$/i, '');
  return value ? `${value} m²` : null;
};

/** „Názov — Lokalita“, bez visiacej pomlčky, keď lokalita chýba. */
export const withPlace = (p: Project) => [p.title, p.location].filter(Boolean).join(' — ');

/** Titulná fotka projektu — index určuje pole `cover` v projects.json (default prvá). */
export const cover = (p: Project) => p.images[p.cover ?? 0] ?? p.images[0];

export const SITE = {
  phoneDisplay: '+421 910 274 925',
  phoneHref: 'tel:+421910274925',
  email: 'arhos.atelier@gmail.com',
  whatsapp:
    'https://wa.me/421910274925?text=' +
    encodeURIComponent('Dobrý deň, mám záujem o nezáväznú konzultáciu.'),
  instagram: 'https://www.instagram.com/arhos.atelier',
  facebook: 'https://www.facebook.com/profile.php?id=61589100601259',
  formspree: 'https://formspree.io/f/meerqgpr',
  cities: 'Michalovce · Košice · Bratislava',
  // TODO: doplniť obchodné meno, IČO a sídlo prevádzkovateľa (zobrazí sa na /ochrana-sukromia)
  operator: 'ARHOS ateliér',
};
