import assert from 'node:assert/strict';
import test from 'node:test';
import { runnerImport } from 'vite';

const { module: { selection, views } } = await runnerImport('./src/data/photos.ts', {
  configFile: false,
  define: { 'import.meta.env.DEV': 'false' },
});

test('the homepage shows each project once even when several photos have drawings', () => {
  const [garden, living, street, bath] = Object.keys(views).map((id) => '/' + id + '.jpg');
  const house = { id: 1, images: [street, garden] };
  const interior = { id: 2, images: [bath, living] };
  assert.deepEqual(selection([house, interior]), [
    { project: house, url: garden },
    { project: interior, url: living },
  ]);
  assert.equal(selection([house]).length, 1);
  assert.deepEqual(selection([]), []);
});

test('adding a featured project preserves the intro choice and falls back to the cover', () => {
  const original = { id: 1, images: ['/one.webp', '/two.webp'], intro: '/two.webp' };
  const added = { id: 2, featured: true, images: ['/a.webp', '/b.webp'], cover: 1 };
  assert.deepEqual(selection([original, added]), [
    { project: added, url: '/b.webp' },
    { project: original, url: '/two.webp' },
  ]);
});
