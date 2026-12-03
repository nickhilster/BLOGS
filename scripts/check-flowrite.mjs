#!/usr/bin/env node
// check-flowrite.mjs — Flowrite conformance warnings for BLOGS posts.
//
// Flowrite (v0.1, https://github.com/Teambotics-Inc/flowrite) is mandatory for
// every post on both blogs in this repo. This checker is WARNING-LEVEL by
// design: it prints flags and exits 0. The Strip Test is editorial judgment,
// not a mechanical gate. Pass --strict to exit 1 when any flag is raised
// (optional CI use).
//
// Flags per post:
//   - no anchors at all (no flow layer)
//   - possible keyword/label bold (anchor of 3 words or fewer)
//   - over-long anchor (more than 60 words)
//   - high emphasis density (more than 25% of body words inside anchors)

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const strict = process.argv.includes('--strict');
let flags = 0;
let posts = 0;

const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;
const ANCHOR_RE = /\*\*((?:[^*]|\*(?!\*))+)\*\*/g;

function checkPost(name, body) {
  posts++;
  const text = body.replace(/```[\s\S]*?```/g, ''); // ignore code fences
  const anchors = [...text.matchAll(ANCHOR_RE)].map((m) => m[1].trim());
  const local = [];
  if (anchors.length === 0) local.push('NO ANCHORS — post has no flow layer');
  for (const a of anchors) {
    const w = words(a);
    if (w <= 3) local.push(`possible keyword/label bold (${w}w): "${a.slice(0, 60)}"`);
    if (w > 60) local.push(`over-long anchor (${w}w): "${a.slice(0, 60)}..."`);
  }
  const bodyWords = words(text.replace(/\*\*/g, ''));
  const anchorWords = anchors.reduce((s, a) => s + words(a), 0);
  if (bodyWords > 0 && anchorWords / bodyWords > 0.25) {
    local.push(`high emphasis density: ${Math.round((100 * anchorWords) / bodyWords)}% of words inside anchors`);
  }
  if (local.length) {
    flags += local.length;
    console.log(`\n${name}`);
    for (const f of local) console.log(`  ! ${f}`);
  }
}

// NikDesign: one MDX file per post; strip frontmatter before checking.
const mdxDir = join(root, 'nikdesign', 'src', 'content', 'posts');
for (const f of readdirSync(mdxDir).filter((x) => x.endsWith('.mdx')).sort()) {
  let t = readFileSync(join(mdxDir, f), 'utf8');
  if (t.startsWith('---')) t = t.split('---').slice(2).join('---');
  checkPost(`nikdesign/${f}`, t);
}

// TeamBotics: posts live in src/data/*.ts content modules. In static-posts.ts
// each post body is a top-level `const <name>Content = String.raw`...`` block
// (the slug metadata array sits at the end of the file), so check each const
// block as one post. Posts whose content is imported from sibling modules
// are checked in their own module files.
const dataDir = join(root, 'teambotics', 'src', 'data');
for (const f of readdirSync(dataDir).filter((x) => x.endsWith('.ts')).sort()) {
  const t = readFileSync(join(dataDir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  if (f === 'static-posts.ts') {
    const segments = t.split(/(?=^const \w+)/m);
    for (const seg of segments) {
      const m = seg.match(/^const (\w+Content) = String\.raw`/);
      if (m) checkPost(`teambotics/static-posts.ts#${m[1]}`, seg);
    }
  } else {
    checkPost(`teambotics/${f}`, t);
  }
}

console.log(`\nFlowrite check: ${posts} posts scanned, ${flags} warning(s).`);
if (strict && flags > 0) process.exit(1);
