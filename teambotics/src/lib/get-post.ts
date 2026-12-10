import { publishedPosts } from './published-posts.ts';

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  tags: string[];
  cover_image_url: string | null;
  published_at: string | null;
};

export function resolvePostBySlug(slug: string): Post | null {
  return publishedPosts().find((post) => post.slug === slug) ?? null;
}
