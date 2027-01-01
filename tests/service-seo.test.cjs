const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
function load(file) {
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const context = { exports: {}, require: name => {
    if (name === '@/lib/service-live') return { getPublishedServices: async () => load('lib/service-listings.snapshot.json') };
    if (name === 'next/server') return { connection: async () => {} };
    let target = name.startsWith('@/') ? name.slice(2) : path.join(path.dirname(file), name);
    if (!path.extname(target)) target += '.ts';
    return load(target);
  }};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, context);
  return context.exports;
}
test('localized directory metadata links all four languages including Chinese', () => {
  const { servicesPageMetadata } = load('lib/services-page-metadata.ts');
  for (const language of ['ru', 'ko', 'en', 'zh']) {
    const metadata = servicesPageMetadata(language);
    assert.equal(metadata.alternates.canonical, `https://www.88esx.com/${language}/services`);
    assert.equal(metadata.alternates.languages.zh, 'https://www.88esx.com/zh/services');
    assert.equal(metadata.openGraph.url, metadata.alternates.canonical);
  }
  assert.match(servicesPageMetadata('zh').title, /韩国/);
});

test('profile routing accepts encoded and normalized Korean URLs', () => {
  const slugs = load('lib/service-profile-slugs.json');
  const { serviceProfileId } = load('lib/service-profile-path.ts');
  for (const [id, slug] of Object.entries(slugs)) {
    for (const form of ['NFC', 'NFD']) {
      assert.equal(serviceProfileId(slug.normalize(form)), id);
      assert.equal(serviceProfileId(encodeURIComponent(slug.normalize(form))), id);
    }
  }
  assert.equal(serviceProfileId('%ZZ'), undefined);
  assert.equal(serviceProfileId('missing-profile'), undefined);
});
test('every published profile has one canonical URL in the sitemap and unique metadata', async () => {
  const rows = load('lib/service-listings.snapshot.json');
  const sitemap = await load('app/sitemap.ts').default();
  const { serviceProfilePath } = load('lib/service-profile-path.ts');
  const { serviceProfileMetadata } = load('lib/service-profile-metadata.ts');
  const urls = sitemap.map(entry => entry.url);
  const { topics, languages } = load('app/services/insurance/content.ts');
  const categories = load('lib/directory-topics.ts').directoryTopics.filter(t => t.slug !== 'insurance');
  assert.equal(urls.length, rows.length + 12 + categories.length + topics.length * languages.length);
  assert.ok(urls.includes('https://www.88esx.com/map/index.html'));
  assert.ok(urls.includes('https://www.88esx.com/zh/services'));
  assert.equal(new Set(urls).size, urls.length);
  for (const row of rows) {
    const canonical = 'https://www.88esx.com' + serviceProfilePath(row.id);
    assert.ok(urls.includes(canonical));
    const meta = serviceProfileMetadata(row);
    assert.equal(meta.alternates.canonical, canonical);
    assert.ok(meta.title.includes(row.name));
    assert.ok(meta.description.includes(row.name));
  }
  assert.ok(!urls.some(url => /\/admin|\/account|\/api\/|\/register/.test(url)));
  assert.equal(serviceProfilePath('7dab9a53-66c5-409c-ab50-9f6a5c8b48cf'), '/services/tkhay-alina');
});

test('topic pages contain distinct relevant listings and appear in the sitemap', async () => {
  const { directoryTopics, topicListings: filterTopic } = load('lib/directory-topics.ts');
  const topicListings = topic => filterTopic(topic, load('lib/service-listings.snapshot.json'));
  const sitemap = (await load('app/sitemap.ts').default()).map(entry => entry.url);
  assert.equal(new Set(directoryTopics.map(t => t.slug)).size, directoryTopics.length);
  const signatures = new Set();
  for (const topic of directoryTopics) {
    const rows = topicListings(topic);
    assert.ok(rows.length > 0, topic.slug);
    assert.equal(new Set(rows.map(r => r.id)).size, rows.length);
    assert.ok(rows.every(r => [r.category, ...(r.categories || [])].some(c => topic.categories.includes(c))));
    assert.ok(sitemap.includes('https://www.88esx.com/services/category/' + topic.slug));
    signatures.add(rows.map(r => r.id).sort().join(','));
  }
  assert.equal(signatures.size, directoryTopics.length);
  assert.ok(topicListings(directoryTopics.find(t => t.slug === 'medicine')).some(r => /психолог/i.test(r.description)));
  assert.ok(topicListings(directoryTopics.find(t => t.slug === 'auto-moto')).some(r => /мотодилер/i.test(r.description)));
});

test('city guides distinguish Asan and Ansan and match the street address', () => {
  const { directoryTopics, topicListings } = load('lib/directory-topics.ts');
  const topic = directoryTopics.find(t => t.slug === 'restaurants-ansan');
  const row = {category:'Рестораны и кафе', city:'Ансан', name:'Example'};
  const result = topicListings(topic, [
    {...row, id:'1', address:'충청남도 아산시 신창면 순천향로 35'},
    {...row, id:'2', address:'경기도 안산시 단원구 화랑로 26'},
  ]);
  assert.equal(result.length, 1);
  assert.equal(result[0].id, '2');
});

test('profile markup distinguishes people and organizations and omits personal contacts', () => {
  const { profileSchema } = load('lib/service-profile-metadata.ts');
  for (const row of load('lib/service-listings.snapshot.json')) {
    const entity = profileSchema(row).mainEntity;
    assert.equal(entity.name, row.name);
    if (['manager','interpreter'].includes(row.listing_kind)) {
      assert.equal(entity['@type'], 'Person');
      assert.ok(!entity.telephone && !entity.address);
    } else assert.equal(entity['@type'], row.address?.trim() ? 'LocalBusiness' : 'Organization');
  }
});
