# AgentSurface dogfood: both blogs

Date: 2026-12-30. Source: `BLOGS` at `5fb861d`; AgentSurface's Lighthouse `llms.txt` update was merged in [PR #2](https://github.com/nickhilster/AgentSurface/pull/2).

## Result

Both Astro blogs already publish `/llms.txt` with an H1, a short summary, and links to public Markdown. The local and live indexes return HTTP 200 as `text/plain`. Every listed Markdown URL returns HTTP 200 as `text/markdown`, and its corresponding HTML path returns HTTP 200. The local audit also checks article titles, canonical HTML links, and exact Markdown alternate links.

| Blog | Index links | Markdown URLs | HTML paths | Remaining finding |
| --- | ---: | ---: | ---: | --- |
| NikDesign Journal | 70 | 70/70 | 70/70 | None after the route correction in local preview |
| Teambotics Blog | 42 | 42/42 | 42/42 | None in the link audit |

The layouts previously marked `/llms.txt` as `rel="alternate"`, which describes a second representation of the current page. This change marks it as `rel="describedby"`; the actual page Markdown keeps `rel="alternate" type="text/markdown"`. Production still has the old layout metadata until this change is deployed.

## Corrected content mapping

The first audit found that `/posts/the-great-9-11.md` is the article **The Great 9/11** but declared `/posts/the-great-9-11` as its canonical HTML URL, which renders **A Response to Welcome — 2026**. Nik chose to keep the response at the existing URL and give the original article its own page. The essay now renders at `/posts/the-great-9-11-essay`; its existing Markdown URL declares that page as canonical. The homepage, post cards, and values evidence links use the new HTML route. The response remains at `/posts/the-great-9-11`. No article body or Teambotics authority text changed.

## Reproduction

```powershell
npm ci --prefix nikdesign
npm ci --prefix teambotics
npm test --prefix nikdesign
npm run test:values --prefix teambotics
npm run build --prefix nikdesign
npm run build --prefix teambotics
```

Start the NikDesign static preview at `http://localhost:4321` and the Teambotics dev server at `http://127.0.0.1:4322`, then run:

```powershell
node scripts/audit-agent-surfaces.mjs http://localhost:4321 http://127.0.0.1:4322 --check-metadata
node scripts/audit-agent-surfaces.mjs
```

The local audit now exits zero for both blogs. The pre-change production deployment still reports the previous NikDesign mapping and 69 HTML pages without a canonical link; the new route and metadata are not live yet. The Teambotics Vercel server adapter does not implement `astro preview`, so the local HTTP audit used `astro dev` after a successful production build. It does not prove Vercel's deployment routing.

The normal NikDesign `npm test` run passed 19 tests after the route correction. A separate `npm run verify:posts --prefix nikdesign` check exited 1 with 14 missing identity-style findings and 35 missing-diagram findings across existing posts. `npm run check --prefix nikdesign` also exited 1 with eight existing TypeScript errors in `TopicFilter.astro`. Those checks concern post presentation and client-side topic controls, not the discovery change here; they remain open outside this dogfood fix.

AgentSurface's CLI currently has Next.js App Router and Vite/static adapters, but no Astro adapter. Both adapters returned confidence `0` for both blog roots. Its `inspect`/`generate`/`validate` commands therefore cannot model either blog accurately yet. This run used AgentSurface's portable repo-to-site workflow and direct HTTP checks; framework support is a product gap to address from this evidence.
