---
name: run-quartzwebsite
description: Work on QuartzWebsite (quartzz.xyz) — the Node site server (src/server.js, src/public/app.js) and the Quartz user docs under docs/ (Material theme, built with Zensical from mkdocs.yml) — tests, syntax build check, dev server, local docs preview, and the post-release docs sync. Use before changing the Quartz website or its docs pages.
---

# QuartzWebsite

| Path | What |
|---|---|
| `src/server.js`, `src/public/app.js` | the site server and its client script |
| `tests/server.test.js` | server tests |
| `docs/` + `mkdocs.yml` | Quartz docs at quartzz.xyz/docs (`index.md`, `install.md`, `troubleshooting.md`, …) |

```bash
QB=/Users/preluminance/Coding/PrismMods/.claude/skills/quiet-build/quiet.sh
$QB npm test                      # node --test tests/*.test.js
$QB npm run build                 # node --check on server.js and app.js
npm run dev                       # node --watch src/server.js (long-running: run in background)
venv/bin/zensical serve -a localhost:8001    # docs live preview (long-running)
```

Docs updates after a Quartz release follow the Quartz repo's `agents/docs.md` (skill
`quartz-release` there). Commits: `agents/commits.md`.
