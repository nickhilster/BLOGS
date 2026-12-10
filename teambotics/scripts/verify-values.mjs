import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { getReviewedValues } from '../src/lib/values.ts';

const [blog = 'https://blog.teambotics.app', site = 'https://www.teambotics.app'] = process.argv.slice(2);
const expected = getReviewedValues();
const sha = s => createHash('sha256').update(s, 'utf8').digest('hex');
async function text(origin, path, type) {
  const res = await fetch(new URL(path, origin), { cache:'no-store', redirect:'error', signal:AbortSignal.timeout(12000) });
  assert.ok(res.ok, `${path}: HTTP ${res.status}`);
  assert.ok(res.headers.get('content-type')?.includes(type), `${path}: unexpected type`);
  return res.text();
}
const normalize = s => s.replace(/&(#x[0-9a-f]+|#\d+|quot|apos|amp|lt|gt|nbsp);/gi, (_, k) => {
  if (k[0] === '#') return String.fromCodePoint(k[1].toLowerCase() === 'x' ? parseInt(k.slice(2), 16) : Number(k.slice(1)));
  return ({quot:'"',apos:"'",amp:'&',lt:'<',gt:'>',nbsp:' '})[k] ?? _;
}).replace(/\s+/g, ' ').trim();
const [html, md, api, index, source] = await Promise.all([
  text(blog, '/values', 'text/html'),
  text(blog, '/values.md', 'text/markdown'),
  text(site, '/api/values', 'application/json'),
  text(blog, '/llms.txt', 'text/plain'),
  text(blog, '/values.json', 'application/json'),
]);
assert.deepEqual(JSON.parse(api), expected, 'Website API content differs from the checked release');
assert.deepEqual(JSON.parse(source), expected, 'Blog JSON content differs from the checked release');
assert.ok(html.includes(`data-values-revision="${expected.revision}"`), 'Wrong HTML revision');
assert.ok(md.split('\n').includes(`Revision: ${expected.revision}`), 'Wrong Markdown revision');
assert.ok(html.includes(`datetime="${expected.generatedAt}"`), 'Wrong HTML review timestamp');
assert.ok(md.split('\n').includes(`Reviewed through: ${expected.generatedAt}`), 'Wrong Markdown review timestamp');
const plainHtml = normalize(html.replace(/<[^>]*>/g, ' '));
const plainMd = normalize(md);
for (const phrase of [expected.intro, ...expected.agentPlaybook,
  ...expected.items.flatMap(i => [i.title, i.principle, i.description, i.agentGuidance])]) {
  assert.ok(plainHtml.includes(normalize(phrase)), `HTML missing: ${phrase}`);
  assert.ok(plainMd.includes(normalize(phrase)), `Markdown missing: ${phrase}`);
}
assert.ok(plainHtml.includes(`Grounded in ${expected.sourcePostCount} blog posts`));
assert.ok(md.includes(`Grounded in: ${expected.sourcePostCount} published posts`));
const indexSlugs = [...index.matchAll(/\(https:\/\/blog\.teambotics\.app\/([a-z0-9-]+)\.md\)/g)]
  .map(m => m[1]).filter(s => s !== 'values').sort();
assert.deepEqual(indexSlugs, expected.sourcePostSlugs.slice().sort(), 'Live article index differs from reviewed corpus');
for (const item of expected.items) for (const slug of item.evidencePostSlugs) {
  assert.ok(html.includes(`href="/${slug}"`), `HTML evidence is missing: ${slug}`);
  assert.ok(md.includes(`(https://blog.teambotics.app/${slug})`), `Markdown evidence is missing: ${slug}`);
}
// Read back the actual published articles, not just status codes/slug metadata.
for (let i = 0; i < expected.sourcePosts.length; i += 6) {
  await Promise.all(expected.sourcePosts.slice(i,i+6).map(async p => {
    assert.equal(sha(await text(blog, `/${p.slug}.md`, 'text/markdown')), p.sha256, `Article content drift: ${p.slug}`);
  }));
}
console.log(`Verified three values surfaces, canonical JSON, evidence and ${expected.sourcePostCount} article bodies: ${expected.revision}`);
