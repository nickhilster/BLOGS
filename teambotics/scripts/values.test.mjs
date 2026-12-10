import assert from 'node:assert/strict';
import test from 'node:test';
import { compileValues, getReviewedValues, postDigest, verifyRemovalReceipts, assertAuthority } from '../src/lib/values.ts';

const t0 = '2026-12-10T00:00:00.000Z';
const t1 = '2026-12-10T01:00:00.000Z';
const now = new Date('2026-12-11T00:00:00.000Z');
const source = { intro:'Intro', agentPlaybook:['Do the work'], items:[
  {slug:'value',title:'Value',principle:'Principle',description:'Description',agentGuidance:'Guidance',evidencePostSlugs:['one']},
]};
const article = slug => ({ slug,id:slug,title:slug,excerpt:'Intro',content:'Article contents',author:'Fixture',tags:[],cover_image_url:null,published_at:t0 });
const receipt = (p, reviewedAt=t0) => ({sha256:postDigest(p),note:'Applied the existing guidance.',outcome:'principles-unchanged',reviewedAt,evidenceFor:[]});
const one=article('one'), two=article('two');
const first={one:receipt(one)};
const compile = (posts,receipts=first,authority=source) => compileValues(posts,receipts,authority,now);
test('new publication waits for its own exact review; no change to principles needed',()=>{
  const before=compile([one]);
  assert.throws(()=>compile([one,two]),/Missing or stale.*two/);
  const after=compile([one,two],{...first,two:receipt(two,t1)});
  assert.equal(after.sourcePostCount,2);assert.equal(after.generatedAt,t1);
  assert.equal(before.authorityRevision,after.authorityRevision);
});
test('same inputs, draft absent from public catalog and reordered event produce the same artifact',()=>{
  const next={...first,two:receipt(two,t1)};
  assert.deepEqual(compile([one,two],next),compile([two,one],{two:next.two,one:next.one}));
  assert.equal(compile([one]).sourcePostCount,1);
  assert.throws(()=>compile([one,one]),/duplicate/);
});
test('an edit or concurrent insertion invalidates a stale snapshot',()=>{
  assert.throws(()=>compile([{...one,content:'Edited'},two],{...first,two:receipt(two)}),/stale review.*one/);
  assert.throws(()=>compile([one,two,article('three')],{...first,two:receipt(two)}),/stale review.*three/);
});
test('removal needs original digest and a tombstone; broken links fail',()=>{
  const prev={...first,two:receipt(two)};
  const next={...first,two:{...prev.two,outcome:'removed',reviewedAt:t1}};
  assert.throws(()=>compile([one],prev),/removal receipt/);
  assert.throws(()=>verifyRemovalReceipts(prev,first),/deletion receipt/);
  assert.throws(()=>verifyRemovalReceipts(prev,{...next,two:{...next.two,sha256:'0'.repeat(64)}}),/original digest/);
  verifyRemovalReceipts(prev,next);
  assert.equal(compile([one],next).generatedAt,t1);
  assert.throws(()=>compile([two],{two:receipt(two)}),/Evidence post not published/);
});
test('routine evidence can grow but material principles require owner and exact digest',()=>{
  const before=compile([one]);
  const after=compile([one,two],{...first,two:{...receipt(two,t1),evidenceFor:['value']}});
  assert.equal(before.authorityRevision,after.authorityRevision);
  const edited=compile([one],first,{...source,intro:'Changed direction'});
  assert.throws(()=>assertAuthority(edited.authorityRevision,before.authorityRevision),/Nik/);
  assert.throws(()=>assertAuthority(edited.authorityRevision,before.authorityRevision,{actor:'agent',digest:edited.authorityRevision}),/Nik/);
  assert.doesNotThrow(()=>assertAuthority(edited.authorityRevision,before.authorityRevision,{actor:'nickhilster',digest:edited.authorityRevision}));
});
test('canonical checked-in corpus fully compiles',()=>assert.ok(getReviewedValues().sourcePostCount>=39));
