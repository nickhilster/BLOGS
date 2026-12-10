import { getStaticBlogPost, getStaticBlogPostSummaries } from '../data/static-posts.ts';
import { getExecutiveBlogPost, getExecutiveBlogPostSummaries } from '../data/executive-overrides.ts';
import legacy from '../data/legacy-published-posts.json' with { type: 'json' };
import type { Post } from './get-post.ts';

export function publishedPosts(): Post[] {
  const primary = [
    ...getExecutiveBlogPostSummaries().map(({ slug }) => getExecutiveBlogPost(slug)!),
    ...getStaticBlogPostSummaries().map(({ slug }) => getStaticBlogPost(slug)!),
    ...legacy,
  ];
  const slugs = new Set<string>();
  for (const post of primary) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) || slugs.has(post.slug)) {
      throw new Error(`Invalid or duplicate published slug: ${post.slug}`);
    }
    if (!post.published_at || !Number.isFinite(Date.parse(post.published_at)) || !post.content.trim()) {
      throw new Error(`Missing published date or body: ${post.slug}`);
    }
    slugs.add(post.slug);
  }
  return primary;
}

export function renderPostMarkdown(post: Post): string {
  const date = post.published_at ? new Date(post.published_at).toISOString().slice(0, 10) : 'unknown';
  return [
    `# ${post.title}`, '', `> ${post.excerpt}`, '',
    `**Author:** ${post.author}  `, `**Published:** ${date}  `,
    `**Tags:** ${post.tags.join(', ')}  `, `**Canonical URL:** https://blog.teambotics.app/${post.slug}`,
    '', '---', post.content, '',
  ].join('\n');
}
