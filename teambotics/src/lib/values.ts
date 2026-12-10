import { createHash } from 'node:crypto';
import principles from '../data/values/principles.json' with { type: 'json' };
import reviewData from '../data/values/reviews.json' with { type: 'json' };
import { publishedPosts, renderPostMarkdown } from './published-posts.ts';
import type { Post } from './get-post.ts';

export type Review = {
  sha256: string;
  reviewedAt: string;
  outcome: 'principles-unchanged' | 'removed';
  note: string;
  evidenceFor: string[];
};
type Principles = typeof principles;
const digest = (value: string) => createHash('sha256').update(value, 'utf8').digest('hex');
export const postDigest = (post: Post) => digest(renderPostMarkdown(post));
const hex = /^[a-f0-9]{64}$/;

export function authorityDigest(doc: Pick<Principles,'intro'|'agentPlaybook'|'items'>): string {
  return digest(JSON.stringify({
    intro: doc.intro,
    agentPlaybook: doc.agentPlaybook,
    items: doc.items.map(({ slug, title, principle, description, agentGuidance }) =>
      ({ slug, title, principle, description, agentGuidance })),
  }));
}

export function compileValues(posts: Post[], receipts: Record<string, Review>, source: Principles, now = new Date()) {
  const slugs = new Set(posts.map(p => p.slug));
  const valueSlugs = new Set(source.items.map(x => x.slug));
  if (!posts.length || slugs.size !== posts.length || valueSlugs.size !== source.items.length) {
    throw new Error('Empty corpus or duplicate article/principle ID');
  }
  for (const [slug, r] of Object.entries(receipts)) {
    if (!r || !hex.test(r.sha256) || !r.note?.trim() ||
        !Number.isFinite(Date.parse(r.reviewedAt)) || new Date(r.reviewedAt).toISOString() !== r.reviewedAt ||
        Date.parse(r.reviewedAt) > now.valueOf() ||
        !Array.isArray(r.evidenceFor) || r.evidenceFor.some(v => !valueSlugs.has(v)) ||
        (slugs.has(slug) ? r.outcome !== 'principles-unchanged' : r.outcome !== 'removed' || r.evidenceFor.length > 0)) {
      throw new Error(`Invalid review or removal receipt: ${slug}`);
    }
  }
  const sourcePosts = posts.slice().sort((a,b) => a.slug.localeCompare(b.slug, 'en')).map(post => {
    const sha256 = postDigest(post);
    const receipt = Object.hasOwn(receipts, post.slug) ? receipts[post.slug] : undefined;
    if (!receipt || receipt.sha256 !== sha256) throw new Error(`Missing or stale review for ${post.slug}`);
    if (Date.parse(receipt.reviewedAt) < Date.parse(post.published_at ?? '')) {
      throw new Error(`Review predates article publication date: ${post.slug}`);
    }
    return { slug: post.slug, title: post.title, sha256, reviewedAt: receipt.reviewedAt };
  });
  const items = source.items.map(item => {
    for (const slug of item.evidencePostSlugs) {
      if (!slugs.has(slug)) throw new Error(`Evidence post not published: ${slug}`);
    }
    return { ...item, evidencePostSlugs: [...new Set([
      ...item.evidencePostSlugs,
      ...sourcePosts.filter(p => receipts[p.slug].evidenceFor.includes(item.slug)).map(p => p.slug),
    ])] };
  });
  const document = {
    schemaVersion: 1,
    generatedAt: Object.values(receipts).map(r => r.reviewedAt).sort().at(-1)!,
    sourcePostCount: sourcePosts.length,
    sourcePostSlugs: sourcePosts.map(x => x.slug),
    sourcePosts,
    authorityRevision: authorityDigest(source),
    intro: source.intro,
    agentPlaybook: source.agentPlaybook,
    items,
  };
  return { ...document, revision: digest(JSON.stringify(document)) };
}

export function getReviewedValues() {
  return compileValues(publishedPosts(), reviewData as Record<string, Review>, principles);
}

export function verifyRemovalReceipts(previous: Record<string, Review>, current: Record<string, Review>) {
  for (const [slug, old] of Object.entries(previous)) {
    const next = Object.hasOwn(current, slug) ? current[slug] : undefined;
    if (!next || (next.outcome === 'removed' && next.sha256 !== old.sha256)) {
      throw new Error(`Missing original digest or deletion receipt: ${slug}`);
    }
  }
}

export function assertAuthority(candidate: string, live: string, approval: { digest?: string; actor?: string } = {}) {
  if (candidate !== live && !(approval.actor === 'nickhilster' && approval.digest === candidate)) {
    throw new Error(`Material values change requires Nik's explicit release approval for ${candidate}`);
  }
}
