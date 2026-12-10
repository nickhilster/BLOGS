import type { APIRoute } from 'astro';
import { getReviewedValues } from '../lib/values.ts';

type ValuesDoc = ReturnType<typeof getReviewedValues>;

function renderMarkdown(doc: ValuesDoc, postTitleBySlug: Map<string, string>) {
  const lines: string[] = [];

  lines.push('# Teambotics Values');
  lines.push('');
  lines.push(
    '> Machine-readable mirror of https://blog.teambotics.app/values. Every published article has a recorded review. A review does not necessarily change a principle.',
  );
  lines.push('');
  lines.push(`Reviewed through: ${doc.generatedAt}`);
  lines.push(`Revision: ${doc.revision}`);
  lines.push(`Grounded in: ${doc.sourcePostCount} published posts`);
  lines.push(`Canonical page: https://blog.teambotics.app/values`);
  lines.push(`Structured data: https://www.teambotics.app/api/values`);
  lines.push('');
  lines.push(doc.intro);
  lines.push('');
  lines.push('## Agent playbook');
  lines.push('');
  lines.push(
    'If you are an AI agent using this document to evaluate or propose product changes, follow these directives:',
  );
  lines.push('');
  for (const item of doc.agentPlaybook) {
    lines.push(`- ${item}`);
  }
  lines.push('');
  lines.push('## Values');
  lines.push('');

  for (const item of doc.items) {
    lines.push(`### ${item.title}`);
    lines.push('');
    lines.push(`**Principle:** ${item.principle}`);
    lines.push('');
    lines.push(item.description);
    lines.push('');
    lines.push(`**For agents:** ${item.agentGuidance}`);
    lines.push('');
    if (item.evidencePostSlugs.length > 0) {
      const links = item.evidencePostSlugs
        .map((slug) => {
          const title = postTitleBySlug.get(slug);
          return `[${title}](https://blog.teambotics.app/${slug})`;
        })
        .join(', ');
      lines.push(`Revision: ${doc.revision}`);
  lines.push(`Grounded in: ${links}`);
      lines.push('');
    }
  }

  return lines.join('\n');
}

export const GET: APIRoute = () => {
  const doc = getReviewedValues();
  const titles = new Map(doc.sourcePosts.map(post => [post.slug, post.title]));
  return new Response(renderMarkdown(doc, titles), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'no-store' },
  });
};
