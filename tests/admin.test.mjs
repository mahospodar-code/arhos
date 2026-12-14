import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import publishHandler from '../api/publish.js';
import loginHandler from '../api/login.js';
import { documentFor, projectList } from '../server/portfolio.js';

const file = readFileSync(new URL('../src/data/projects.json', import.meta.url));
const projects = projectList(JSON.parse(file));
const version = 'a'.repeat(40);
const password = randomBytes(32).toString('hex');
Object.assign(process.env, {
  VERCEL_ENV: 'production',
  GITHUB_TOKEN: 'test-only',
  ARHOS_ADMIN_PASSWORD: password,
  CLOUDINARY_API_KEY: 'test-key',
  CLOUDINARY_API_SECRET: 'test-secret',
});
const rejectNetwork = () => {
  throw new Error('Tests may not contact external services');
};
global.fetch = rejectNetwork;
afterEach(() => {
  global.fetch = rejectNetwork;
});

async function request(
  body,
  cookie = '',
  headers = {},
  handler = body?.action === 'login' ? loginHandler : publishHandler,
) {
  const response = {
    headers: {},
    setHeader(key, value) {
      this.headers[key] = value;
    },
    status(code) {
      this.code = code;
      return this;
    },
    json(value) {
      this.value = value;
      return this;
    },
  };
  return handler(
    {
      method: 'POST',
      body,
      headers: {
        host: 'www.arhos.sk',
        origin: 'https://www.arhos.sk',
        'x-arhos-admin': '1',
        'content-type': Buffer.isBuffer(body) ? 'application/octet-stream' : 'application/json',
        cookie,
        ...headers,
      },
    },
    response,
  );
}
async function session() {
  const res = await request({ action: 'login', password });
  assert.equal(res.code, 200);
  assert.deepEqual(res.value, { ok: true });
  assert.match(res.headers['Cache-Control'], /no-store/);
  const cookie = res.headers['Set-Cookie'];
  assert.match(cookie, /HttpOnly; Secure; SameSite=Strict; Max-Age=7200/);
  return cookie.split(';')[0];
}
function githubFile() {
  return Response.json({ sha: version, content: file.toString('base64') });
}
test('Only authenticated same-origin production edits are accepted', async () => {
  for (const action of ['load', 'publish']) assert.equal((await request({ action })).code, 401);
  assert.equal((await request({ action: 'verify', password })).code, 400);
  assert.equal((await request({ action: 'login', password: 'incorrect' })).code, 401);
  const cookie = await session();
  assert.equal((await request({ action: 'load' }, cookie, { origin: 'https://example.org' })).code, 403);
  assert.equal((await request({ action: 'load' }, cookie, { 'x-arhos-admin': '' })).code, 403);
  assert.equal((await request({ action: 'load' }, cookie, { host: 'preview.example.org' })).code, 403);
  assert.equal((await request({ action: 'load' }, cookie + 'x')).code, 401);
  assert.match((await request({ action: 'logout' }, cookie)).headers['Set-Cookie'], /Max-Age=0/);
});
test('Sessions expire and rotating credentials invalidates existing cookies', async (t) => {
  const cookie = await session();
  const now = Date.now();
  t.mock.method(Date, 'now', () => now + 7210000);
  assert.equal((await request({ action: 'load' }, cookie)).code, 401);
  t.mock.restoreAll();
  process.env.ARHOS_ADMIN_PASSWORD = randomBytes(32).toString('hex');
  try {
    assert.equal((await request({ action: 'load' }, cookie)).code, 401);
  } finally {
    process.env.ARHOS_ADMIN_PASSWORD = password;
  }
});
test('Real portfolio survives validation and both languages stay in sync', () => {
  const data = JSON.parse(documentFor(projects));
  assert.deepEqual(data.sk, projects);
  assert.equal(data.en[0].title, projects[0].titleEn || projects[0].title);
  assert.deepEqual(data.en[0].images, projects[0].images);
  assert.deepEqual(
    data.en.map((p) => p.cover),
    projects.map((p) => p.cover),
  );
});
test('Invalid edits are rejected before repository I/O', async () => {
  const cookie = await session();
  const p = projects[0];
  assert.equal((await request({ action: 'publish', projects: [], version }, cookie)).code, 422);
  for (const list of [
    [],
    [p, p],
    [{ ...p, images: [] }],
    [{ ...p, cover: -1 }],
    [{ ...p, category: null }],
    [{ ...p, images: ['https://example.org/img.jpeg'] }],
    [{ ...p, images: ['blob:local'] }],
    [{ ...p, title: ' ' }],
    [{ ...p, intro: 'not-a-photo' }],
    [
      { ...p, id: 1, featured: true },
      { ...p, id: 2, featured: true },
    ],
  ]) {
    assert.throws(() => documentFor(list), { status: 422 });
  }
});
test('Editor reads the latest revision, rejects stale saves and forwards the base SHA on commit', async () => {
  const cookie = await session();
  let writes = 0;
  global.fetch = async (url, options) => {
    if (options.method !== 'PUT') return githubFile();
    writes++;
    const body = JSON.parse(options.body);
    assert.equal(body.sha, version);
    assert.equal(body.branch, 'main');
    const saved = JSON.parse(Buffer.from(body.content, 'base64'));
    assert.equal(saved.sk[0].title, updated[0].title);
    return Response.json({ content: { sha: 'b'.repeat(40) } });
  };
  const load = await request({ action: 'load' }, cookie);
  assert.equal(load.value.version, version);
  const updated = structuredClone(projects);
  updated[0].title = projects[0].title === 'Test' ? 'Test 2' : 'Test';
  const save = { action: 'publish', projects: updated };
  assert.equal((await request({ ...save, version: 'c'.repeat(40) }, cookie)).code, 409);
  assert.equal(writes, 0);
  const result = await request({ ...save, version }, cookie);
  assert.equal(writes, 1);
  assert.equal(result.value.version, 'b'.repeat(40));
  global.fetch = async (_, options) =>
    options.method === 'PUT' ? Response.json({}, { status: 409 }) : githubFile();
  assert.equal((await request({ ...save, version }, cookie)).code, 409);
});
test('Authenticated upload checks type and size, uses a signed form and returns only a media URL', async () => {
  const cookie = await session();
  const file = readFileSync(
    new URL('../public/images/portfolio/e2er1nlxlpt8ohegope9-840.webp', import.meta.url),
  );
  assert.equal((await request(file)).code, 401);
  assert.equal((await request(Buffer.alloc(100), cookie)).code, 415);
  assert.equal((await request(Buffer.alloc(4000001), cookie)).code, 413);
  global.fetch = async (url, { body }) => {
    assert.equal(url, 'https://api.cloudinary.com/v1_1/dm5dsjnjk/image/upload');
    const id = body.get('public_id');
    assert.match(id, /^arhos\/[a-f0-9]{64}$/);
    assert.match(body.get('signature'), /^[a-f0-9]{64}$/);
    assert.equal(body.get('overwrite'), 'false');
    assert.equal(body.get('asset_folder'), 'arhos-web');
    assert.equal(body.get('file').size, file.length);
    return Response.json({
      public_id: id,
      secure_url: 'https://res.cloudinary.com/dm5dsjnjk/image/upload/v123/' + id + '.webp',
      format: 'webp',
      width: 840,
      height: 470,
    });
  };
  const result = await request(file, cookie);
  assert.equal(result.code, 200);
  assert.deepEqual(Object.keys(result.value), ['url']);
  assert.match(result.value.url, /\/v123\/arhos\//);
});
test('Internal failures are not returned to the browser', async () => {
  const cookie = await session();
  global.fetch = async () => {
    throw new Error('sensitive backend details');
  };
  const result = await request({ action: 'load' }, cookie);
  assert.equal(result.code, 502);
  assert.doesNotMatch(JSON.stringify(result.value), /sensitive backend details/);
});

test('Login is isolated at its own rate-limitable path and unavailable in preview', async () => {
  assert.equal((await request({ action: 'login', password }, '', {}, publishHandler)).code, 400);
  assert.equal((await request({ action: 'load' }, '', {}, loginHandler)).code, 400);
  process.env.VERCEL_ENV = 'preview';
  try {
    assert.equal((await request({ action: 'login', password })).code, 403);
  } finally {
    process.env.VERCEL_ENV = 'production';
  }
});
test('Missing server configuration prevents admin access', async () => {
  delete process.env.ARHOS_ADMIN_PASSWORD;
  try {
    assert.equal((await request({ action: 'login', password })).code, 503);
  } finally {
    process.env.ARHOS_ADMIN_PASSWORD = password;
  }
});
test('Anonymous and authenticated requests cannot upload with missing Cloudinary settings', async () => {
  const cookie = await session();
  delete process.env.CLOUDINARY_API_SECRET;
  try {
    assert.equal((await request(Buffer.alloc(100))).code, 401);
    assert.equal((await request(Buffer.alloc(100), cookie)).code, 503);
    global.fetch = async () => githubFile();
    assert.equal((await request({ action: 'load' }, cookie)).value.uploadsReady, false);
  } finally {
    process.env.CLOUDINARY_API_SECRET = 'test-secret';
  }
});
test('The selected introduction, cover and captions survive a bilingual edit', () => {
  const p = projects[0];
  const intro = p.images.at(-1);
  const captions = { [intro]: { sk: 'Dvor', en: 'Courtyard' } };
  const data = JSON.parse(
    documentFor([{ ...p, intro, captions, cover: p.images.length - 1, extra: 'ignored' }]),
  );
  for (const lang of ['sk', 'en']) {
    assert.deepEqual(data[lang][0].captions, captions);
    assert.equal(data[lang][0].intro, intro);
    assert.equal(data[lang][0].cover, p.images.length - 1);
    assert.equal(Object.hasOwn(data[lang][0], 'extra'), false);
  }
});

test('Server refuses an oversized portfolio and invalid photo metadata from the provider', async () => {
  const cookie = await session();
  const oversized = await request({ action: 'publish', projects, version }, cookie, {
    'content-length': '950001',
  });
  assert.equal(oversized.code, 413);
  const bytes = readFileSync(
    new URL('../public/images/portfolio/e2er1nlxlpt8ohegope9-840.webp', import.meta.url),
  );
  global.fetch = async (url, { body }) => {
    const id = body.get('public_id');
    return Response.json({
      public_id: id,
      secure_url: 'https://res.cloudinary.com/dm5dsjnjk/image/upload/v123/' + id + '.webp',
      format: 'webp',
      width: 9999,
      height: 470,
    });
  };
  assert.equal((await request(bytes, cookie)).code, 422);
});
test('Per-session publication budget resets after one minute', async (t) => {
  const cookie = await session();
  const body = { action: 'publish', version, projects: [] };
  for (let i = 0; i < 8; i++) assert.equal((await request(body, cookie)).code, 422);
  assert.equal((await request(body, cookie)).code, 429);
  const now = Date.now();
  t.mock.method(Date, 'now', () => now + 61000);
  assert.equal((await request(body, cookie)).code, 422);
});
