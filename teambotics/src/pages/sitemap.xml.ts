import type { APIRoute } from 'astro';
import { getAllPosts } from '../lib/get-all-posts.ts';

const SITE = 'https://blog.teambotics.app';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export const GET: APIRoute = () => {
  const posts = getAllPosts();

  // The published blog corpus only: homepage, values, and every published
  // post from the same data source as the homepage and llms.txt. Drafts are
  // kept out of that catalog, and the 404, .md/.json endpoints, and
  // standalone application pages are deliberately not listed.
  const urls: { loc: string; lastmod?: string }[] = [
    { loc: `${SITE}/` },
    { loc: `${SITE}/values` },
    ...posts.map((post) => ({
      loc: `${SITE}/${post.slug}`,
      lastmod: post.published_at
        ? new Date(post.published_at).toISOString().slice(0, 10)
        : undefined,
    })),
  ];

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(({ loc, lastmod }) =>
      [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
        '  </url>',
      ].join('\n'),
    ),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
