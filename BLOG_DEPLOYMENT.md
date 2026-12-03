# Blog deployment guardrails

The two sites in this repository are independent Astro applications:

- `nikdesign/` deploys to `blog.nikdesign.ca` through the Vercel project `nikdesign-blog`.
- `teambotics/` deploys to `blog.teambotics.app` through the Vercel project `teambotics-blog`.

Incident note (2026-09-25): both custom domains served their parent website after the blog sources were moved out of the portfolio and Teambotics repositories. The Vercel projects and domains still existed, but the production deployments were stale/misaligned. The immediate recovery was to link each subdirectory explicitly to its existing Vercel project and deploy from that directory. Never deploy a blog subdirectory without first confirming the linked project and custom-domain assignment. GitHub Actions also requires the public `BLOGS` repository secret `VERCEL_TOKEN` before automated production deploys can run.

Migration correction (2026-09-26): the original migration used the same subtree split commit for both directories, so `nikdesign/` contained a duplicate of the Teambotics blog. The NikDesign Journal was restored from commit `79c8713` in `portfolio-website`, the final commit before `blog/` was removed. Before deploying, verify `nikdesign/src/pages/index.astro` identifies `NikDesign Journal` and `teambotics/src/pages/index.astro` identifies `Teambotics Blog`; identical source hashes are a release blocker.

Full incident analysis: [POSTMORTEM-2026-09-25-BLOG-MIGRATION.md](POSTMORTEM-2026-09-25-BLOG-MIGRATION.md).

---

## Flowrite — mandatory for all posts (added 2026-12-02)

Every post published on either blog in this repository (`nikdesign/` and `teambotics/`) MUST follow the **Flowrite protocol** (v0.1 — full specification: https://github.com/Teambotics-Inc/flowrite). This section is the operational rule; the repository holds the complete spec, rationale, and tests.

What that means in practice:

- Write natural full-resolution prose, and embed in it a sparse secondary pathway of **bold semantic anchors** — whole claims and relationships, never keywords, labels, or decoration.
- A reader following only the headings and anchors must be able to reconstruct the post's core through-line without being misled by missing context (the **Strip Test**). The complete prose with all formatting removed must still read naturally (the **Naturalness Test**). Every anchor must direct attention to meaning rather than decorate the page (the **Attention Test**).
- Preserve material uncertainty and qualifications inside the anchors themselves; never bold a claim stripped of a qualification that changes its meaning.
- Emphasis density follows the argument, not a quota. If everything is emphasized, nothing is routed.

**Instruction for any agent drafting or editing a post** (Flowrite Protocol §18, include in the agent's context):

> Follow Flowrite: write natural full-resolution prose while embedding a sparse secondary pathway of emphasized semantic anchors. A reader following primarily those anchors should be able to reconstruct the core through-line without being misled by missing context. Emphasize meaning-bearing claims and relationships rather than keywords. Preserve material uncertainty and qualifications. Before responding, mentally strip away the ordinary prose and verify that the remaining headings and anchors communicate the essential argument; then verify that the complete prose still reads naturally without the formatting.

All existing posts were conformed to the protocol on 2026-12-02 — emphasis only; no post's words were changed (verified mechanically: every file is byte-identical to its pre-conformance version with bold markers stripped).

**Checker:** `node scripts/check-flowrite.mjs` scans every post on both blogs and prints warnings — posts with no anchors, possible keyword/label bold, over-long anchors, high emphasis density. It is warning-level by design (exit 0): the Strip Test is editorial judgment, not a mechanical gate. `--strict` makes it exit non-zero for optional CI use. Run it before publishing a new post and address what it flags, or be able to say why the flag is a deliberate exception (for example, a two-word anchor that is genuinely the post's thesis pivot).
