// The public store ID is fixed so an unrelated Vercel Blob account cannot serve portfolio images.
export const storeId = 'store_DlxZ9EN8UCxEhGrJ';
export const mediaOrigin = 'https://' + storeId.slice(6).toLowerCase() + '.public.blob.vercel-storage.com';
const cloudName = 'dm5dsjnjk';
const cdnPrefix = 'https://res.cloudinary.com/' + cloudName + '/image/upload/';
export function validImage(url) {
  if (typeof url === 'string' && url.startsWith(mediaOrigin + '/portfolio/v1/'))
    return /^[a-f0-9]{64}\.webp$/.test(url.slice((mediaOrigin + '/portfolio/v1/').length));
  return (
    typeof url === 'string' &&
    url.length <= 250 &&
    url.startsWith(cdnPrefix) &&
    /^v[0-9]+\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.(?:webp|jpe?g|png)$/i.test(url.slice(cdnPrefix.length))
  );
}

export class ClientError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
function requireValue(condition, message = 'Skontrolujte údaje projektu.') {
  if (!condition) throw new ClientError(422, message);
}

const categories = {
  Rezidenčné: 'Residential',
  Interiéry: 'Interiors',
  Komerčné: 'Commercial',
  Iné: 'Other',
};
function string(value, limit, required = false) {
  if (value === undefined && !required) return '';
  requireValue(typeof value === 'string' && value.length <= limit && (!required || value.trim()));
  return value.trim();
}

// Only these fields can reach the repository. Never copy arbitrary client properties.
export function documentFor(input) {
  requireValue(
    Array.isArray(input) && input.length > 0 && input.length <= 200,
    'Portfólio musí obsahovať aspoň jeden projekt, najviac 200.',
  );
  const ids = new Set();
  let featured = false;
  const sk = input.map((p) => {
    requireValue(p && Number.isSafeInteger(p.id) && p.id > 0 && !ids.has(p.id));
    ids.add(p.id);
    requireValue(typeof p.category === 'string' && Object.hasOwn(categories, p.category));
    requireValue(p.featured === undefined || typeof p.featured === 'boolean');
    requireValue(!p.featured || !featured, 'Hlavný môže byť len jeden projekt.');
    if (p.featured) featured = true;
    const images = p.images;
    requireValue(
      Array.isArray(images) &&
        images.length > 0 &&
        images.length <= 100 &&
        images.every(validImage) &&
        new Set(images).size === images.length,
      'Skontrolujte fotografie. Každý projekt potrebuje 1 až 100 rôznych záberov.',
    );
    const cover = p.cover ?? 0;
    requireValue(Number.isInteger(cover) && cover >= 0 && cover < images.length);
    requireValue(p.intro === undefined || images.includes(p.intro));
    const captions = {};
    if (p.captions !== undefined) {
      requireValue(p.captions && typeof p.captions === 'object' && !Array.isArray(p.captions));
      for (const [url, value] of Object.entries(p.captions)) {
        requireValue(images.includes(url) && value && typeof value === 'object');
        captions[url] = { sk: string(value.sk, 180), en: string(value.en, 180) };
      }
    }
    return {
      id: p.id,
      title: string(p.title, 80, true),
      category: p.category,
      location: string(p.location, 100),
      year: string(p.year, 15),
      area: string(p.area, 32),
      description: string(p.description, 6000),
      images,
      cover,
      ...(p.intro ? { intro: p.intro } : {}),
      ...(p.featured ? { featured: true } : {}),
      ...(Object.keys(captions).length ? { captions } : {}),
      titleEn: string(p.titleEn, 80),
      descriptionEn: string(p.descriptionEn, 6000),
    };
  });
  const en = sk.map(({ titleEn, descriptionEn, ...p }) => ({
    ...p,
    title: titleEn || p.title,
    description: descriptionEn || p.description,
    category: categories[p.category],
  }));
  const data = JSON.stringify({ sk, en }, null, 2) + '\n';
  requireValue(Buffer.byteLength(data) <= 950000, 'Súbor projektov je príliš veľký na publikovanie.');
  return data;
}

export function projectList(data) {
  return data.sk.map((p) => {
    const en = data.en?.find((item) => item.id === p.id);
    return {
      ...p,
      titleEn: p.titleEn ?? en?.title ?? '',
      descriptionEn: p.descriptionEn ?? en?.description ?? '',
    };
  });
}

async function github(init = {}) {
  const org = process.env.GITHUB_REPO_OWNER || 'mahospodar-code';
  const repo = process.env.GITHUB_REPO_NAME || 'arhos';
  const url =
    'https://api.github.com/repos/' +
    encodeURIComponent(org) +
    '/' +
    encodeURIComponent(repo) +
    '/contents/src/data/projects.json' +
    (init.method === 'PUT' ? '' : '?ref=main');
  const response = await fetch(url, {
    ...init,
    signal: AbortSignal.timeout(15000),
    redirect: 'error',
    cache: 'no-store',
    headers: {
      Authorization: 'Bearer ' + process.env.GITHUB_TOKEN,
      'Content-Type': 'application/json',
      Accept: 'application/vnd.github+json',
    },
  });
  if ([409, 422].includes(response.status)) throw conflict();
  if (!response.ok)
    throw new ClientError(502, 'GitHub nepotvrdil operáciu. Skontrolujte prístup k repozitáru.');
  return response.json();
}

function conflict() {
  return new ClientError(409, 'Portfólio sa medzičasom zmenilo. Novšiu verziu sme neprepísali.');
}

export async function readPortfolio() {
  const { sha, content } = await github();
  const data = JSON.parse(Buffer.from(content, 'base64').toString('utf8'));
  return { version: sha, projects: projectList(data) };
}

export async function publish({ projects, version }) {
  requireValue(typeof version === 'string' && /^[a-f0-9]{40}$/.test(version));
  const content = Buffer.from(documentFor(projects)).toString('base64');
  // Compare before writing and send exactly the editor's base SHA for GitHub's atomic check.
  const current = await github();
  if (current.sha !== version) throw conflict();
  if (current.content?.replace(/\s/g, '') === content) return { version };
  const result = await github({
    method: 'PUT',
    body: JSON.stringify({
      message: 'ARHOS • Aktualizácia portfólia',
      content,
      sha: version,
      branch: 'main',
    }),
  });
  if (!result.content?.sha) throw new Error('Missing revision');
  return { version: result.content.sha };
}
