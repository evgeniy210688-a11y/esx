const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const listing = { id: '3e6115c2-bf83-4a40-8523-d988635ac801', description: 'Новое описание кафе', city: 'Хвасонг, Паран', category: 'Рестораны и кафе' };
const translated = { description: '카페 소개\n\nУслуги:\n• 배달', city: '화성, 발안', category: '음식점 및 카페' };
const key = (language, source = listing) => JSON.stringify([language, source.id, source.description, source.city, source.category]);
function setup({ stored = {}, fetcher, storageUnavailable = false } = {}) {
  const calls = [];
  let saved = JSON.stringify(stored);
  const globals = {
    localStorage: {
      getItem() { if (storageUnavailable) throw Error('storage'); return saved; },
      setItem(_, value) { if (storageUnavailable) throw Error('storage'); saved = value; },
    },
    fetch: async (url, options) => {
      calls.push({ url, body: JSON.parse(options.body) });
      return fetcher ? fetcher(options) : Response.json(translated);
    },
  };
  function load(file) {
    if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
    const context = { ...globals, exports: {}, require: name => {
      let target = path.join(path.dirname(file), name);
      if (!path.extname(target)) target += '.ts';
      return load(target);
    }};
    vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, context);
    return context.exports;
  }
  return { load: load('lib/load-service-translation.ts').loadServiceTranslation, calls, stored: () => JSON.parse(saved) };
}
test('direct profile visit fetches missing translation and shares it with the directory', async () => {
  const s = setup();
  const result = await s.load('ko', listing, new AbortController().signal);
  assert.equal(result.city, '화성, 발안');
  assert.match(result.description, /배달/);
  assert.deepEqual(s.calls, [{ url: '/api/services/translate', body: { id: listing.id, target: 'ko' } }]);
  assert.deepEqual(s.stored()[key('ko')], translated);
  await s.load('ko', listing, new AbortController().signal);
  assert.equal(s.calls.length, 1);
});
test('uses directory cache, but language and description changes require a new translation', async () => {
  const s = setup({ stored: { [key('ko')]: translated } });
  await s.load('ko', listing, new AbortController().signal);
  assert.equal(s.calls.length, 0);
  await s.load('zh', listing, new AbortController().signal);
  await s.load('ko', { ...listing, description: 'Изменённое описание' }, new AbortController().signal);
  assert.equal(s.calls.length, 2);
});
test('disabled storage does not block profile translation', async () => {
  const s = setup({ storageUnavailable: true });
  assert.equal((await s.load('en', listing, new AbortController().signal)).city, translated.city);
});
test('failed or malformed responses are not cached and can be retried', async () => {
  let attempt = 0;
  const s = setup({ fetcher: async () => ++attempt === 1 ? Response.json({}, { status: 503 }) : attempt === 2 ? Response.json({ description: 'missing fields' }) : Response.json(translated) });
  await assert.rejects(s.load('ko', listing, new AbortController().signal));
  await assert.rejects(s.load('ko', listing, new AbortController().signal));
  assert.deepEqual(s.stored(), {});
  assert.equal((await s.load('ko', listing, new AbortController().signal)).city, translated.city);
});
test('an abandoned language request cannot populate the cache', async () => {
  const controller = new AbortController();
  const s = setup({ fetcher: async () => { controller.abort(); return Response.json(translated); } });
  await assert.rejects(s.load('ko', listing, controller.signal));
  assert.deepEqual(s.stored(), {});
});
test('provider quota errors pause directory work and never enter the cache', async () => {
  for (const [status, code] of [[502, 'credit_balance_exhausted'], [429, 'rate_limit'], [503, 'not_configured']]) {
    const s = setup({ fetcher: () => Response.json({code}, {status}) });
    await assert.rejects(s.load('ko', listing, new AbortController().signal), /Translation paused/);
    assert.deepEqual(s.stored(), {});
  }
});
