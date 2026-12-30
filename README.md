# BLOGS

Public monorepo for the two independently deployed Astro blogs:

- `nikdesign/` — [blog.nikdesign.ca](https://blog.nikdesign.ca/)
- `teambotics/` — [blog.teambotics.app](https://blog.teambotics.app/)

Each blog keeps its own package, lockfile, Astro configuration, content, and deployment boundary. The repository uses GitHub Actions so routine validation and deployments run from a public repository.

See [POSTMORTEM-2026-09-25-BLOG-MIGRATION.md](POSTMORTEM-2026-09-25-BLOG-MIGRATION.md) for the migration incident, root causes, resolution, and prevention work.

## Local development

```powershell
npm ci --prefix nikdesign
npm ci --prefix teambotics
npm run build --prefix nikdesign
npm run build --prefix teambotics
```

## GitHub Actions

`blog-ci.yml` builds both blogs on pull requests and pushes. The deploy workflows expect the Vercel project/org secrets documented in `.github/workflows/README.md`.

## Publishing to TeamBotics

Company blog articles and their digest-bound values reviews ship together. See [the TeamBotics publishing and recovery guide](teambotics/PUBLISHING.md). This contract does not change the other blogs in this repository.

## Agent-readable surfaces

Both blogs publish `/llms.txt` and Markdown post routes. To check the currently deployed indexes and every listed Markdown/HTML pair, run `node scripts/audit-agent-surfaces.mjs`. For local testing, pass both preview origins and `--check-metadata`; see the [AgentSurface dogfood report](AGENTSURFACE_DOGFOOD_2026-12-30.md) for commands and the outstanding NikDesign content mapping.
