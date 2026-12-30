// Read-only audit of both published llms.txt indexes and every listed Markdown/HTML pair.
// Pass two local preview origins to audit a checkout; omit them to audit production.
const origins = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
if (origins.length !== 0 && origins.length !== 2) {
  throw new Error('Pass both preview origins, or omit both to audit production.');
}
const checkMetadata = process.argv.includes('--check-metadata');
const sites = [
  { name: 'NikDesign', preview: origins[0] ?? 'https://blog.nikdesign.ca', canonical: 'https://blog.nikdesign.ca' },
  { name: 'Teambotics', preview: origins[1] ?? 'https://blog.teambotics.app', canonical: 'https://blog.teambotics.app' },
];

async function inspect(site) {
  const failures = [];
  const index = await fetch(`${site.preview}/llms.txt`);
  const body = await index.text();
  if (index.status !== 200) failures.push(`/llms.txt: HTTP ${index.status}`);
  if (!index.headers.get('content-type')?.includes('text/plain')) failures.push('/llms.txt: unexpected content type');
  if (!/^# \S[^\n]*\n\n> /m.test(body)) failures.push('/llms.txt: missing opening title or summary');
  const links = [...body.matchAll(/^- \[[^\]]+\]\(([^)]+)\)(?:: .+)?$/gm)].map((match) => match[1]);
  if (links.length === 0) failures.push('/llms.txt: no links');
  if (new Set(links).size !== links.length) failures.push('/llms.txt: duplicate links');
  let markdown = 0;
  let html = 0;
  for (let i = 0; i < links.length; i += 8) {
    await Promise.all(links.slice(i, i + 8).map(async (link) => {
      try {
        const target = new URL(link, site.canonical);
        if (target.origin !== site.canonical) {
          failures.push(`${link}: external link`);
          return;
        }
        const response = await fetch(new URL(target.pathname, site.preview));
        if (response.status !== 200) failures.push(`${target.pathname}: HTTP ${response.status}`);
        if (target.pathname.endsWith('.md')) {
          markdown++;
          if (!response.headers.get('content-type')?.includes('text/markdown')) failures.push(`${target.pathname}: not text/markdown`);
          const page = await response.text();
          if (page.length < 50) failures.push(`${target.pathname}: short Markdown response`);
          const declaredCanonical = page.match(/^\*\*Canonical URL:\*\*\s+(https?:\/\/\S+)/m)?.[1]
            ?? page.match(/^Canonical page:\s+(https?:\/\/\S+)/m)?.[1];
          const htmlUrl = new URL(declaredCanonical ?? target.pathname.slice(0, -3), site.canonical);
          if (htmlUrl.origin !== site.canonical) failures.push(`${target.pathname}: external canonical HTML URL`);
          const htmlPath = htmlUrl.pathname;
          const htmlResponse = await fetch(new URL(htmlPath, site.preview));
          if (htmlResponse.status !== 200) failures.push(`${htmlPath}: HTTP ${htmlResponse.status}`);
          else {
            html++;
            if (!htmlResponse.headers.get('content-type')?.includes('text/html')) failures.push(`${htmlPath}: not text/html`);
            const htmlBody = await htmlResponse.text();
            const canonicalHref = htmlBody.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"[^>]*>/i)?.[1];
            const canonicalPath = canonicalHref ? new URL(canonicalHref, site.canonical).pathname.replace(/\/$/, '') : null;
            if (canonicalPath !== htmlPath.replace(/\/$/, '')) failures.push(`${htmlPath}: missing or mismatched HTML canonical link`);
            const markdownTitle = page.match(/^# (.+)$/m)?.[1];
            const htmlTitle = htmlBody.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]
              ?.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'");
            if (htmlPath !== '/values' && markdownTitle && !htmlTitle?.includes(markdownTitle)) {
              failures.push(`${htmlPath}: HTML title does not match Markdown title`);
            }
            const markdownAlternates = [...htmlBody.matchAll(/<link\b[^>]*rel="alternate"[^>]*type="text\/markdown"[^>]*>/gi)];
            if (!markdownAlternates.some(([tag]) => {
              const href = tag.match(/href="([^"]+)"/i)?.[1];
              if (!href) return false;
              const alternate = new URL(href, site.canonical);
              return alternate.origin === site.canonical && alternate.pathname === target.pathname;
            })) {
              failures.push(`${htmlPath}: no matching Markdown alternate link`);
            }
            if (checkMetadata && !/<link\b[^>]*rel="describedby"[^>]*href="\/llms\.txt"[^>]*>/i.test(htmlBody)) {
              failures.push(`${htmlPath}: no llms.txt describedby link`);
            }
          }
        }
      } catch (error) {
        failures.push(`${link}: ${error.message}`);
      }
    }));
  }
  return { name: site.name, indexStatus: index.status, links: links.length, markdown, html, failures };
}

for (const site of sites) {
  try {
    const result = await inspect(site);
    console.log(JSON.stringify(result, null, 2));
    if (result.failures.length) process.exitCode = 1;
  } catch (error) {
    console.error(`${site.name}: ${error.message}`);
    process.exitCode = 1;
  }
}
