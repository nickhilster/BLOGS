# AgentSurface dogfood: both blogs

Date: 2026-12-30. Source: `BLOGS` at `5fb861d`; AgentSurface's Lighthouse `llms.txt` update was merged in [PR #2](https://github.com/nickhilster/AgentSurface/pull/2).

## Result

Both Astro blogs already publish `/llms.txt` with an H1, a short summary, and links to public Markdown. The local and live indexes return HTTP 200 as `text/plain`. Every listed Markdown URL returns HTTP 200 as `text/markdown`, and its corresponding HTML path returns HTTP 200.

| Blog | Index links | Markdown URLs | HTML paths | Remaining finding |
| --- | ---: | ---: | ---: | --- |
| NikDesign Journal | 70 | 70/70 | 70/70 | One Markdown/HTML content mismatch described below |
| Teambotics Blog | 42 | 42/42 | 42/42 | None in the link audit |

The layouts previously marked `/llms.txt` as `rel="alternate"`, which describes a second representation of the current page. This change marks it as `rel="describedby"`; the actual page Markdown keeps `rel="alternate" type="text/markdown"`. The local audit after the change reports no metadata gaps except the NikDesign route below. Production still has the old layout metadata until this change is deployed.

## Unresolved content mapping

`/posts/the-great-9-11.md` is the article **The Great 9/11** and declares `https://blog.nikdesign.ca/posts/the-great-9-11` as its canonical HTML URL. That HTML path renders **A Response to Welcome — 2026**, from a separate first-party page. It correctly does not advertise the article Markdown as an alternate representation of the response page. The index still links to the article Markdown. The owner needs to decide whether these are one evolving article or two distinct works, then give each a truthful canonical destination. No article text or route was changed in this dogfood run.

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

The audit exits nonzero while the NikDesign content mapping remains unresolved. The Teambotics Vercel server adapter does not implement `astro preview`, so the local HTTP audit used `astro dev` after a successful production build. It does not prove Vercel's deployment routing.

The normal NikDesign `npm test` run passed 18 tests. A separate `npm run verify:posts --prefix nikdesign` check exited 1 with 14 missing identity-style findings and 35 missing-diagram findings across existing posts. Those checks concern post presentation, not the discovery metadata changed here; they remain open outside this dogfood fix.

AgentSurface's CLI currently has Next.js App Router and Vite/static adapters, but no Astro adapter. Both adapters returned confidence `0` for both blog roots. Its `inspect`/`generate`/`validate` commands therefore cannot model either blog accurately yet. This run used AgentSurface's portable repo-to-site workflow and direct HTTP checks; framework support is a product gap to address from this evidence.
