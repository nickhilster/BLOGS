import type { APIRoute } from 'astro';
import { getAllPosts } from '../lib/get-all-posts.ts';

export const GET: APIRoute = () => {
  const posts = getAllPosts();

  const lines = [
    '# Teambotics Blog',
    '',
    '> Teambotics is an AI lab building agents for humans. Field notes, implementation patterns, and',
    '> pragmatic guidance for turning AI into dependable work.',
    '',
    '## Pages',
    '',
    '- [Teambotics Values](https://blog.teambotics.app/values.md): The values evidenced across the Teambotics blog archive, with agent guidance for evaluating product changes.',
    '',
    '## Posts',
    '',
    ...posts.map(
      (post) => `- [${post.title}](https://blog.teambotics.app/${post.slug}.md): ${post.excerpt}`,
    ),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
