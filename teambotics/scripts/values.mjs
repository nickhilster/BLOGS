import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getReviewedValues, postDigest, verifyRemovalReceipts, assertAuthority, authorityDigest } from '../src/lib/values.ts';
import { publishedPosts, renderPostMarkdown } from '../src/lib/published-posts.ts';

const path = new URL('../src/data/values/reviews.json', import.meta.url);
const [action, slug, note, ...tags] = process.argv.slice(2);
const receipts = JSON.parse(fs.readFileSync(path, 'utf8'));
const own = (key) => Object.hasOwn(receipts, key) ? receipts[key] : undefined;
if (action === 'pending') {
  const posts = publishedPosts();
  for (const p of posts) if (own(p.slug)?.sha256 !== postDigest(p) || own(p.slug)?.outcome !== 'principles-unchanged') console.log(p.slug, p.title);
  for (const [key,r] of Object.entries(receipts)) if (r.outcome !== 'removed' && !posts.some(p => p.slug === key)) console.log(key, '(removed)');
} else if (action === 'review' || action === 'remove') {
  assert.match(slug ?? '', /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(note?.trim(), 'A specific editorial note is required');
  const post = publishedPosts().find(p => p.slug === slug);
  const previous = own(slug);
  if (action === 'review') assert.ok(post, 'Not a published article');
  else assert.ok(!post && previous && !tags.length, 'Remove the article and retain its previous review digest');
  const row = {
    sha256: post ? postDigest(post) : previous.sha256,
    outcome: post ? 'principles-unchanged' : 'removed',
    note: note.trim(),
    evidenceFor: [...new Set(tags)].sort(),
  };
  const keys = ['sha256','outcome','note','evidenceFor'];
  if (previous && keys.every(k => JSON.stringify(previous[k]) === JSON.stringify(row[k]))) {
    console.log('Identical review already recorded; unchanged');
  } else {
    receipts[slug] = { ...row, reviewedAt: new Date().toISOString() };
    const tmp = new URL(path.href + '.' + process.pid + '.tmp');
    fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries(Object.entries(receipts).sort(([a],[b]) => a.localeCompare(b,'en'))), null, 2) + '\n', { flag:'wx' });
    fs.renameSync(tmp,path);
    console.log('Recorded review for',slug);
  }
} else if (action === 'check') {
  if (slug) verifyRemovalReceipts(JSON.parse(fs.readFileSync(slug,'utf8')), receipts);
  const doc = getReviewedValues();
  console.log(`Reviewed values: ${doc.sourcePostCount} posts, revision ${doc.revision}`);
} else if (action === 'json') {
  console.log(JSON.stringify(getReviewedValues()));
} else if (action === 'release-authority') {
  const res = await fetch('https://www.teambotics.app/api/values', { redirect:'error', signal:AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`Cannot verify live authority: HTTP ${res.status}`);
  const live = await res.json();
  const computed = authorityDigest(live);
  if (live.authorityRevision && live.authorityRevision !== computed) throw new Error('Live authority checksum mismatch');
  const candidate = getReviewedValues();
  assertAuthority(candidate.authorityRevision, computed, { actor:process.env.VALUES_ACTOR, digest:process.env.VALUES_APPROVED_DIGEST });
  const blogOrigin = 'https://blog.teambotics.app';
  const active = await fetch(blogOrigin + '/values.json', { redirect:'error', signal:AbortSignal.timeout(12000) });
  if (active.status === 404) {
    assert.ok(process.env.VALUES_ACTOR === 'nickhilster' && process.env.VALUES_INITIAL_CUTOVER === 'true',
      'Initial cutover requires Nik to dispatch the workflow with initial_cutover enabled.');
    // Detect a publication or edit on the retiring path after the backfill snapshot.
    const index = await fetch(blogOrigin + '/llms.txt', { redirect:'error', signal:AbortSignal.timeout(12000) });
    assert.ok(index.ok, 'Cannot verify the old public corpus index');
    const oldSlugs = [...(await index.text()).matchAll(/\(https:\/\/blog\.teambotics\.app\/([a-z0-9-]+)\.md\)/g)]
      .map(m=>m[1]).filter(x=>x!=='values').sort();
    const carried = publishedPosts().filter(p=>candidate.sourcePostSlugs.includes(p.slug));
    assert.deepEqual(oldSlugs, carried.map(p=>p.slug).sort(), 'Initial cutover requires the same public article inventory');
    for(let i=0;i<carried.length;i+=6) await Promise.all(carried.slice(i,i+6).map(async p=>{
      const r = await fetch(blogOrigin+'/'+p.slug+'.md', {redirect:'error', signal:AbortSignal.timeout(12000)});
      assert.ok(r.ok && r.headers.get('content-type')?.includes('text/markdown'),'Could not verify '+p.slug);
      assert.equal(await r.text(), renderPostMarkdown(p), 'Published body changed since audit: '+p.slug);
    }));
  } else {
    assert.ok(active.ok, 'Could not verify current blog release');
    const previous = await active.json();
    assert.ok(Array.isArray(previous.sourcePosts), 'Current live review inventory missing');
    verifyRemovalReceipts(Object.fromEntries(previous.sourcePosts.map(p=>[p.slug,{sha256:p.sha256}])), receipts);
  }
  console.log('Principle authority and publication baseline checked',candidate.authorityRevision);
} else throw new Error('Use pending, review <slug> <note> [value IDs], remove <slug> <note>, check [base-receipts], json, or release-authority');
