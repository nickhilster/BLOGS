import { publishedPosts } from './published-posts.ts';
import type { Post } from './get-post.ts';

export type PostSummary = Omit<Post, 'content'>;

export function getAllPosts(): PostSummary[] {
  return publishedPosts().map(({ content: _body, ...summary }) => summary)
    .sort((a, b) => Date.parse(b.published_at ?? '') - Date.parse(a.published_at ?? ''));
}
