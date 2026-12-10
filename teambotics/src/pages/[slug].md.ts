import type { APIRoute } from 'astro';
import { resolvePostBySlug } from '../lib/get-post.ts';
import { renderPostMarkdown } from '../lib/published-posts.ts';

export const GET: APIRoute = ({ params }) => {
  const post = params.slug ? resolvePostBySlug(params.slug) : null;
  return post
    ? new Response(renderPostMarkdown(post), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
    : new Response('Not found', { status: 404 });
};
